export type ProductCategory =
  | 'chocolate'
  | 'namkeen'
  | 'ladoo'
  | 'sweets'
  | 'gift-boxes';

export type ProductStatus = 'draft' | 'published' | 'unpublished';

export type PaymentMethod = 'razorpay' | 'upi' | 'card_demo' | 'cod';

export type PaymentStatus = 'pending' | 'paid' | 'failed' | 'refunded';

export type OrderStatus =
  | 'confirmed'
  | 'packing'
  | 'shipped'
  | 'delivered'
  | 'cancelled';

export interface ProductOption {
  label: string;
  priceDelta: number;
  stock: number;
}

export interface Product {
  id: string;
  name: string;
  slug: string;
  category: ProductCategory;
  description: string;
  shortNote?: string;
  price: number;
  compareAtPrice?: number;
  stock: number;
  status: ProductStatus;
  badge?: string;
  featured: boolean;
  bestseller: boolean;
  newArrival: boolean;
  images: string[];
  options: ProductOption[];
  ingredients?: string;
  shelfLife?: string;
  weightLabel?: string;
  createdBy: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface ProductInput {
  name: string;
  slug: string;
  category: ProductCategory;
  description: string;
  shortNote?: string;
  price: number;
  compareAtPrice?: number;
  stock: number;
  status: ProductStatus;
  badge?: string;
  featured: boolean;
  bestseller: boolean;
  newArrival: boolean;
  images: string[];
  options: ProductOption[];
  ingredients?: string;
  shelfLife?: string;
  weightLabel?: string;
}

export interface CartItem {
  key: string;
  productId: string;
  name: string;
  category: ProductCategory;
  image: string;
  optionLabel: string;
  unitPrice: number;
  quantity: number;
  maxStock: number;
}

export interface CartTotals {
  itemCount: number;
  subtotal: number;
  discount: number;
  deliveryFee: number;
  total: number;
  promoCode: string;
  freeDeliveryRemaining: number;
}

export interface OrderItem {
  productId: string;
  name: string;
  optionLabel: string;
  unitPrice: number;
  quantity: number;
  image: string;
}

export interface Order {
  id: string;
  orderNumber: string;
  customerUid: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  addressLine: string;
  city: string;
  state: string;
  postalCode: string;
  deliveryNote?: string;
  items: OrderItem[];
  subtotal: number;
  discount: number;
  deliveryFee: number;
  total: number;
  promoCode?: string;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  paymentRef: string;
  orderStatus: OrderStatus;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface ContactMessage {
  id: string;
  senderUid: string;
  name: string;
  email: string;
  topic: string;
  message: string;
  createdAt?: unknown;
}

export interface AuthState {
  ready: boolean;
  uid: string | null;
  email: string | null;
  displayName: string | null;
  emailVerified: boolean;
  isAdmin: boolean;
}
