import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import { auth, db, handleFirestoreError, OperationType } from './config';
import { FIELD_LIMITS } from './constants';
import type {
  CartItem,
  CartTotals,
  Order,
  OrderStatus,
  PaymentMethod,
  PaymentStatus,
} from './types';

export interface CheckoutPayload {
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  addressLine: string;
  city: string;
  state: string;
  postalCode: string;
  deliveryNote?: string;
  paymentMethod: PaymentMethod;
  /** Masked display label only — never raw card number or CVV */
  maskedRefHint?: string;
  /** Pre-generated order number so Razorpay receipt matches Firestore orderNumber */
  orderNumber?: string;
  /** Server-verified Razorpay reference returned by /api/payments/razorpay/verify */
  verifiedPaymentRef?: string;
}

function mapDocToOrder(id: string, data: Record<string, unknown>): Order {
  return {
    id,
    orderNumber: String(data.orderNumber || id),
    customerUid: String(data.customerUid || ''),
    customerName: String(data.customerName || ''),
    customerEmail: String(data.customerEmail || ''),
    customerPhone: String(data.customerPhone || ''),
    addressLine: String(data.addressLine || ''),
    city: String(data.city || ''),
    state: String(data.state || ''),
    postalCode: String(data.postalCode || ''),
    deliveryNote: typeof data.deliveryNote === 'string' ? data.deliveryNote : '',
    items: Array.isArray(data.items)
      ? data.items.map((item) => {
          const i = item as Record<string, unknown>;
          return {
            productId: String(i.productId || ''),
            name: String(i.name || ''),
            optionLabel: String(i.optionLabel || ''),
            unitPrice: Number(i.unitPrice || 0),
            quantity: Number(i.quantity || 1),
            image: String(i.image || ''),
          };
        })
      : [],
    subtotal: Number(data.subtotal || 0),
    discount: Number(data.discount || 0),
    deliveryFee: Number(data.deliveryFee || 0),
    total: Number(data.total || 0),
    promoCode: typeof data.promoCode === 'string' ? data.promoCode : '',
    paymentMethod: (data.paymentMethod as PaymentMethod) || 'cod',
    paymentStatus: (data.paymentStatus as PaymentStatus) || 'pending',
    paymentRef: String(data.paymentRef || ''),
    orderStatus: (data.orderStatus as OrderStatus) || 'confirmed',
    createdAt: data.createdAt,
    updatedAt: data.updatedAt,
  };
}

export function generateOrderNumber(): string {
  const rand = Math.floor(1000 + Math.random() * 9000);
  const stamp = Date.now().toString(36).toUpperCase().slice(-4);
  return `SC-${stamp}-${rand}`;
}

function generateMaskedPaymentRef(method: PaymentMethod, hint?: string): string {
  const token = Math.random().toString(36).toUpperCase().slice(2, 8);
  if (method === 'cod') return `COD-${token}`;
  if (method === 'razorpay') return `RZP-PEND-${token}`;
  if (method === 'upi') {
    const clean = (hint || '').replace(/[^a-zA-Z0-9@._-]/g, '').slice(0, 20);
    return clean ? `UPI-${token}` : `UPI-${token}`;
  }
  const digits = (hint || '').replace(/\D/g, '').slice(-4) || '0000';
  return `CARD-TOK-${digits}-${token}`;
}

class OrderModelImpl {
  async createOrder(
    payload: CheckoutPayload,
    items: CartItem[],
    totals: CartTotals
  ): Promise<Order> {
    const user = auth.currentUser;
    if (!user || !user.uid) {
      throw new Error('Please sign in before placing an order.');
    }
    if (!items.length) {
      throw new Error('Your cart is empty.');
    }

    const customerName = payload.customerName.trim().slice(0, FIELD_LIMITS.customerNameMax);
    const customerEmail = payload.customerEmail.trim().slice(0, FIELD_LIMITS.emailMax);
    const customerPhone = payload.customerPhone.trim().slice(0, FIELD_LIMITS.phoneMax);
    const addressLine = payload.addressLine.trim().slice(0, FIELD_LIMITS.addressMax);
    const city = payload.city.trim().slice(0, FIELD_LIMITS.cityMax);
    const state = payload.state.trim().slice(0, FIELD_LIMITS.stateMax);
    const postalCode = payload.postalCode.trim().slice(0, FIELD_LIMITS.postalMax);
    const deliveryNote = (payload.deliveryNote || '').trim().slice(0, FIELD_LIMITS.deliveryNoteMax);

    if (customerName.length < 2) throw new Error('Enter your full name.');
    if (customerEmail.length < 5 || !customerEmail.includes('@')) throw new Error('Enter a valid email address.');
    if (customerPhone.length < 7) throw new Error('Enter a valid phone number.');
    if (addressLine.length < 5) throw new Error('Enter your delivery street address.');
    if (city.length < 2 || state.length < 2) throw new Error('Enter your city and state.');
    if (postalCode.length < 4) throw new Error('Enter a valid postal code.');

    // Guarantee Firestore sees the latest email_verified claim before writing
    try {
      await user.getIdToken(true);
    } catch {
      // Continue and let Firestore respond if token refresh fails
    }

    const orderNumber =
      payload.orderNumber && /^[A-Z0-9-]{4,32}$/.test(payload.orderNumber)
        ? payload.orderNumber
        : generateOrderNumber();
    const orderId = orderNumber.toLowerCase();
    const hasVerifiedRazorpay =
      payload.paymentMethod === 'razorpay' && Boolean(payload.verifiedPaymentRef);
    const paymentStatus: PaymentStatus =
      payload.paymentMethod === 'cod'
        ? 'pending'
        : payload.paymentMethod === 'razorpay'
        ? hasVerifiedRazorpay
          ? 'paid'
          : 'pending'
        : 'paid';
    const paymentRef = hasVerifiedRazorpay
      ? String(payload.verifiedPaymentRef).slice(0, 64)
      : generateMaskedPaymentRef(payload.paymentMethod, payload.maskedRefHint);

    const safeItems = items.slice(0, 30).map((i) => ({
      productId: i.productId.slice(0, 128),
      name: i.name.slice(0, 120),
      optionLabel: i.optionLabel.slice(0, 60),
      unitPrice: Math.round(i.unitPrice),
      quantity: Math.max(1, Math.floor(i.quantity)),
      image: i.image.slice(0, 500),
    }));

    const docData: Record<string, unknown> = {
      orderNumber,
      customerUid: user.uid,
      customerName,
      customerEmail,
      customerPhone,
      addressLine,
      city,
      state,
      postalCode,
      deliveryNote,
      items: safeItems,
      subtotal: Math.round(totals.subtotal),
      discount: Math.round(totals.discount),
      deliveryFee: Math.round(totals.deliveryFee),
      total: Math.round(totals.total),
      promoCode: (totals.promoCode || '').slice(0, 32),
      paymentMethod: payload.paymentMethod,
      paymentStatus,
      paymentRef,
      orderStatus: 'confirmed' as OrderStatus,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };

    try {
      await setDoc(doc(db, 'orders', orderId), docData);
      return {
        id: orderId,
        orderNumber,
        customerUid: user.uid,
        customerName,
        customerEmail,
        customerPhone,
        addressLine,
        city,
        state,
        postalCode,
        deliveryNote,
        items: safeItems,
        subtotal: Math.round(totals.subtotal),
        discount: Math.round(totals.discount),
        deliveryFee: Math.round(totals.deliveryFee),
        total: Math.round(totals.total),
        promoCode: totals.promoCode || '',
        paymentMethod: payload.paymentMethod,
        paymentStatus,
        paymentRef,
        orderStatus: 'confirmed',
      };
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, `orders/${orderId}`);
    }
  }

  async getById(orderId: string): Promise<Order | null> {
    if (!orderId || !FIELD_LIMITS.idPattern.test(orderId)) return null;
    try {
      const snap = await getDoc(doc(db, 'orders', orderId));
      if (!snap.exists()) return null;
      return mapDocToOrder(snap.id, snap.data() as Record<string, unknown>);
    } catch (error) {
      handleFirestoreError(error, OperationType.GET, `orders/${orderId}`);
    }
  }

  async listMyOrders(uid: string): Promise<Order[]> {
    if (!uid) return [];
    const path = 'orders';
    try {
      const q = query(
        collection(db, path),
        where('customerUid', '==', uid),
        limit(50)
      );
      const snap = await getDocs(q);
      return snap.docs
        .map((d) => mapDocToOrder(d.id, d.data() as Record<string, unknown>))
        .sort((a, b) => this.sortTimeDesc(a.createdAt, b.createdAt));
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  }

  async listAllAdmin(maxCount = 100): Promise<Order[]> {
    const path = 'orders';
    try {
      const q = query(collection(db, path), limit(maxCount));
      const snap = await getDocs(q);
      return snap.docs
        .map((d) => mapDocToOrder(d.id, d.data() as Record<string, unknown>))
        .sort((a, b) => this.sortTimeDesc(a.createdAt, b.createdAt));
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  }

  async updateStatus(
    orderId: string,
    orderStatus: OrderStatus,
    paymentStatus: PaymentStatus
  ): Promise<void> {
    if (!orderId || !FIELD_LIMITS.idPattern.test(orderId)) {
      throw new Error('Invalid order ID.');
    }
    const path = `orders/${orderId}`;
    try {
      await updateDoc(doc(db, 'orders', orderId), {
        orderStatus,
        paymentStatus,
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, path);
    }
  }

  async remove(orderId: string): Promise<void> {
    if (!orderId || !FIELD_LIMITS.idPattern.test(orderId)) {
      throw new Error('Invalid order ID.');
    }
    const path = `orders/${orderId}`;
    try {
      await deleteDoc(doc(db, 'orders', orderId));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, path);
    }
  }

  private sortTimeDesc(a: unknown, b: unknown): number {
    const getMs = (v: unknown) => {
      if (v && typeof v === 'object' && 'toMillis' in v && typeof (v as { toMillis: () => number }).toMillis === 'function') {
        return (v as { toMillis: () => number }).toMillis();
      }
      return 0;
    };
    return getMs(b) - getMs(a);
  }
}

export const OrderModel = new OrderModelImpl();
