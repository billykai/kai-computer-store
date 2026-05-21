export type Product = {
  id: number;
  slug: string;
  name: string;
  category: string;
  description: string;
  price: number;
  stock: number;
  image: string;
  featured: number;
};

export type CartItem = {
  productId: number;
  quantity: number;
  name: string;
  price: number;
  stock: number;
  image: string;
  subtotal: number;
};

export type CartSummary = {
  cartId: string;
  items: CartItem[];
  total: number;
  totalItems: number;
};

export type OrderStatus =
  | "awaiting_payment"
  | "payment_under_review"
  | "paid"
  | "shipping"
  | "completed";

export type Order = {
  id: number;
  customer_name: string;
  phone: string;
  email: string;
  address: string;
  total_amount: number;
  status: OrderStatus;
  created_at: string;
};

export type OrderItem = {
  id: number;
  order_id: number;
  product_id: number;
  product_name: string;
  price: number;
  quantity: number;
  image: string;
};

export type Payment = {
  id: number;
  order_id: number;
  bank_name: string;
  account_name: string;
  account_number: string;
  qr_code: string;
  transfer_reference: string | null;
  slip_url: string | null;
  status: string;
};

export type DashboardData = {
  products: Product[];
  orders: Array<Order & { item_count: number }>;
};
