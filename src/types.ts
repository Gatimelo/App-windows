export interface Product {
  id: string;
  name: string;
  price: number;
  category: string;
  emoji: string;
  stock: number;
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export interface SplitPayment {
  method: PaymentMethod;
  amount: number;
}

export interface Customer {
  id: string;
  name: string;
  phone: string;
  email: string;
  address: string;
  notes: string;
  createdAt: Date;
  totalSpent: number;
  orderCount: number;
}

export interface Order {
  id: string;
  items: CartItem[];
  subtotal: number;
  discount: number;
  total: number;
  // Legacy single payment (kept for backwards compat)
  paymentMethod?: 'especes' | 'carte';
  amountPaid: number;
  change: number;
  // New split payments
  splitPayments?: SplitPayment[];
  // Customer
  customerId?: string;
  customerName?: string;
  createdAt: Date;
}

export type PaymentMethod = 'especes' | 'carte';
