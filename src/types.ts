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

export interface Order {
  id: string;
  items: CartItem[];
  subtotal: number;
  discount: number;
  total: number;
  paymentMethod: 'especes' | 'carte';
  amountPaid: number;
  change: number;
  createdAt: Date;
}

export type PaymentMethod = 'especes' | 'carte';
