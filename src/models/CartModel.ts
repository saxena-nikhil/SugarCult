import {
  FREE_DELIVERY_THRESHOLD,
  PROMO_CODES,
  STANDARD_DELIVERY_FEE,
} from './constants';
import type { CartItem, CartTotals, Product, ProductOption } from './types';

const STORAGE_KEY = 'sugarcult_cart_v1';
const PROMO_STORAGE_KEY = 'sugarcult_promo_v1';

type CartListener = (items: CartItem[], totals: CartTotals) => void;

class CartModelImpl {
  private items: CartItem[] = [];
  private promoCode = '';
  private listeners = new Set<CartListener>();

  constructor() {
    this.load();
  }

  private load(): void {
    if (typeof window === 'undefined') return;
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          this.items = parsed.filter(
            (x) =>
              x &&
              typeof x.productId === 'string' &&
              typeof x.unitPrice === 'number' &&
              typeof x.quantity === 'number' &&
              x.quantity > 0
          );
        }
      }
      this.promoCode = (window.localStorage.getItem(PROMO_STORAGE_KEY) || '').toUpperCase();
    } catch {
      this.items = [];
      this.promoCode = '';
    }
  }

  private save(): void {
    if (typeof window === 'undefined') return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(this.items));
      window.localStorage.setItem(PROMO_STORAGE_KEY, this.promoCode);
    } catch {
      // Ignore storage quota errors
    }
  }

  getItems(): CartItem[] {
    return this.items.map((item) => ({ ...item }));
  }

  getPromoCode(): string {
    return this.promoCode;
  }

  addItem(product: Product, option?: ProductOption, quantity = 1): CartItem | null {
    const qty = Math.max(1, Math.min(20, Math.floor(quantity)));
    const selectedOption = option || product.options[0] || {
      label: product.weightLabel || 'Standard',
      priceDelta: 0,
      stock: product.stock,
    };
    const maxStock = Math.max(0, Math.min(product.stock, selectedOption.stock || product.stock));
    if (maxStock <= 0) return null;

    const unitPrice = Math.max(0, Math.round(product.price + (selectedOption.priceDelta || 0)));
    const key = `${product.id}__${selectedOption.label}`;
    const existing = this.items.find((i) => i.key === key);

    if (existing) {
      existing.quantity = Math.min(maxStock, existing.quantity + qty);
      existing.maxStock = maxStock;
      existing.unitPrice = unitPrice;
      this.save();
      this.emit();
      return { ...existing };
    }

    const item: CartItem = {
      key,
      productId: product.id,
      name: product.name,
      category: product.category,
      image: product.images[0] || '',
      optionLabel: selectedOption.label,
      unitPrice,
      quantity: Math.min(maxStock, qty),
      maxStock,
    };
    this.items.push(item);
    this.save();
    this.emit();
    return { ...item };
  }

  updateQuantity(key: string, quantity: number): void {
    const item = this.items.find((i) => i.key === key);
    if (!item) return;
    if (quantity <= 0) {
      this.removeItem(key);
      return;
    }
    item.quantity = Math.min(Math.max(1, item.maxStock || 20), Math.floor(quantity));
    this.save();
    this.emit();
  }

  removeItem(key: string): void {
    this.items = this.items.filter((i) => i.key !== key);
    this.save();
    this.emit();
  }

  clear(): void {
    this.items = [];
    this.promoCode = '';
    this.save();
    this.emit();
  }

  applyPromo(rawCode: string): { ok: boolean; message: string } {
    const code = rawCode.trim().toUpperCase();
    if (!code) {
      this.promoCode = '';
      this.save();
      this.emit();
      return { ok: true, message: 'Promo code removed.' };
    }
    const rule = PROMO_CODES[code];
    if (!rule) {
      return { ok: false, message: 'That promo code is not valid. Try FIRSTBITE or SWEET10.' };
    }
    const subtotal = this.items.reduce((sum, i) => sum + i.unitPrice * i.quantity, 0);
    if (subtotal < rule.minSubtotal) {
      return {
        ok: false,
        message: `Add ₹${rule.minSubtotal - subtotal} more to unlock ${code}.`,
      };
    }
    this.promoCode = code;
    this.save();
    this.emit();
    return { ok: true, message: `${code} applied: ${rule.label}.` };
  }

  getTotals(): CartTotals {
    const itemCount = this.items.reduce((sum, i) => sum + i.quantity, 0);
    const subtotal = this.items.reduce((sum, i) => sum + i.unitPrice * i.quantity, 0);
    let discount = 0;
    let activeCode = '';

    if (this.promoCode && PROMO_CODES[this.promoCode]) {
      const rule = PROMO_CODES[this.promoCode];
      if (subtotal >= rule.minSubtotal) {
        discount = Math.round((subtotal * rule.percent) / 100);
        activeCode = this.promoCode;
      }
    }

    const discountedSubtotal = Math.max(0, subtotal - discount);
    const deliveryFee =
      subtotal === 0 || discountedSubtotal >= FREE_DELIVERY_THRESHOLD
        ? 0
        : STANDARD_DELIVERY_FEE;
    const total = discountedSubtotal + deliveryFee;
    const freeDeliveryRemaining = Math.max(0, FREE_DELIVERY_THRESHOLD - discountedSubtotal);

    return {
      itemCount,
      subtotal,
      discount,
      deliveryFee,
      total,
      promoCode: activeCode,
      freeDeliveryRemaining,
    };
  }

  subscribe(listener: CartListener): () => void {
    this.listeners.add(listener);
    listener(this.getItems(), this.getTotals());
    return () => {
      this.listeners.delete(listener);
    };
  }

  private emit(): void {
    const snapshot = this.getItems();
    const totals = this.getTotals();
    this.listeners.forEach((fn) => fn(snapshot, totals));
  }
}

export const CartModel = new CartModelImpl();
