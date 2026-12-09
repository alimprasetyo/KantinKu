export interface Category {
  id: number;
  name: string;
  slug: string;
}

export interface Product {
  id: number;
  categoryId: number;
  categoryName: string;
  name: string;
  description: string;
  price: number;
  imageUrl: string;
  isPopular: boolean;
  isAvailable: boolean;
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export type OrderStatus =
  | 'pending'
  | 'processing'
  | 'ready'
  | 'completed'
  | 'cancelled';

export interface OrderItem {
  id: number;
  productId: number;
  productName: string;
  unitPrice: number;
  quantity: number;
  subtotal: number;
  imageUrl?: string;
}

export interface Order {
  id: number;
  orderCode: string;
  accessToken?: string;
  customerName: string;
  customerPhone: string;
  notes?: string;
  paymentMethod: 'CASH_ON_PICKUP';
  totalPrice: number;
  status: OrderStatus;
  createdAt: string;
  items: OrderItem[];
}

export interface AdminUser {
  id: number;
  name: string;
  email: string;
}

export interface AdminLoginResponse {
  token: string;
  admin: AdminUser;
}

export interface AdminDashboardStats {
  todayTotal: number;
  pendingCount: number;
  processingCount: number;
  readyCount: number;
  completedCount: number;
  cancelledCount: number;
}

export interface AdminDashboardData {
  stats: AdminDashboardStats;
  recentOrders: Order[];
}
