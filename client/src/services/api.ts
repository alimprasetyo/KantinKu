import axios from 'axios';
import type {
  AdminDashboardData,
  AdminLoginResponse,
  AdminUser,
  Category,
  Order,
  OrderStatus,
  Product,
} from '../types';

export const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data: T;
  errors?: Record<string, string>;
}

export interface CreateOrderPayload {
  customerName: string;
  customerPhone: string;
  notes?: string;
  items: Array<{
    productId: number;
    quantity: number;
  }>;
}

export function extractApiErrorMessage(
  error: unknown,
  fallback = 'Terjadi kesalahan saat menghubungi server.'
): string {
  if (axios.isAxiosError(error)) {
    const data = error.response?.data as
      | { message?: string; errors?: Record<string, string> }
      | undefined;
    if (data?.message) return data.message;
    if (error.code === 'ERR_NETWORK') {
      return 'Tidak dapat terhubung ke server. Pastikan backend berjalan di port 5000.';
    }
  }
  return fallback;
}

export async function fetchCategories(): Promise<Category[]> {
  const res = await apiClient.get<ApiResponse<Category[]>>('/categories');
  return res.data.data;
}

export async function fetchProducts(params?: {
  category?: number | string;
  search?: string;
  popular?: boolean;
}): Promise<Product[]> {
  const res = await apiClient.get<ApiResponse<Product[]>>('/products', {
    params,
  });
  return res.data.data;
}

export async function fetchProductById(id: number): Promise<Product> {
  const res = await apiClient.get<ApiResponse<Product>>(`/products/${id}`);
  return res.data.data;
}

export async function createOrderApi(
  payload: CreateOrderPayload
): Promise<Order> {
  const res = await apiClient.post<ApiResponse<Order>>('/orders', payload);
  return res.data.data;
}

export async function fetchOrdersApi(tokens: string[]): Promise<Order[]> {
  const res = await apiClient.get<ApiResponse<Order[]>>('/orders', {
    params: { tokens: tokens.join(',') },
  });
  return res.data.data;
}

export async function fetchOrderByIdApi(
  id: number,
  token: string
): Promise<Order> {
  const res = await apiClient.get<ApiResponse<Order>>(`/orders/${id}`, {
    params: { token },
  });
  return res.data.data;
}

export async function verifyCustomerOrderAccessApi(
  orderCode: string,
  customerPhone: string
): Promise<Order> {
  const res = await apiClient.post<ApiResponse<Order>>(
    '/orders/verify-access',
    { orderCode, customerPhone }
  );
  return res.data.data;
}

export async function adminLoginApi(payload: {
  email: string;
  password: string;
}): Promise<AdminLoginResponse> {
  const res = await apiClient.post<ApiResponse<AdminLoginResponse>>(
    '/admin/login',
    payload
  );
  return res.data.data;
}

export async function fetchAdminMeApi(token: string): Promise<AdminUser> {
  const res = await apiClient.get<ApiResponse<AdminUser>>('/admin/me', {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  return res.data.data;
}

export async function adminLogoutApi(token: string): Promise<void> {
  await apiClient.post(
    '/admin/logout',
    {},
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );
}

export async function fetchAdminDashboardApi(
  token: string
): Promise<AdminDashboardData> {
  const res = await apiClient.get<ApiResponse<AdminDashboardData>>(
    '/admin/dashboard',
    {
      headers: { Authorization: `Bearer ${token}` },
    }
  );
  return res.data.data;
}

export async function fetchAdminOrdersApi(
  token: string,
  params?: { search?: string; status?: string; date?: string }
): Promise<Order[]> {
  const res = await apiClient.get<ApiResponse<Order[]>>('/admin/orders', {
    headers: { Authorization: `Bearer ${token}` },
    params,
  });
  return res.data.data;
}

export async function fetchAdminOrderByIdApi(
  token: string,
  id: number
): Promise<Order> {
  const res = await apiClient.get<ApiResponse<Order>>(`/admin/orders/${id}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return res.data.data;
}

export async function updateAdminOrderStatusApi(
  token: string,
  id: number,
  status: OrderStatus
): Promise<Order> {
  const res = await apiClient.patch<ApiResponse<Order>>(
    `/admin/orders/${id}/status`,
    { status },
    {
      headers: { Authorization: `Bearer ${token}` },
    }
  );
  return res.data.data;
}

export interface AdminProductPayload {
  name: string;
  description: string;
  price: number;
  categoryId: number;
  imageUrl: string;
  isAvailable: boolean;
  isPopular: boolean;
}

export async function fetchAdminProductsApi(
  token: string,
  params?: { search?: string; category?: string; availability?: string }
): Promise<Product[]> {
  const res = await apiClient.get<ApiResponse<Product[]>>('/admin/products', {
    headers: { Authorization: `Bearer ${token}` },
    params,
  });
  return res.data.data;
}

export async function createAdminProductApi(
  token: string,
  payload: AdminProductPayload
): Promise<Product> {
  const res = await apiClient.post<ApiResponse<Product>>(
    '/admin/products',
    payload,
    {
      headers: { Authorization: `Bearer ${token}` },
    }
  );
  return res.data.data;
}

export async function updateAdminProductApi(
  token: string,
  id: number,
  payload: AdminProductPayload
): Promise<Product> {
  const res = await apiClient.put<ApiResponse<Product>>(
    `/admin/products/${id}`,
    payload,
    {
      headers: { Authorization: `Bearer ${token}` },
    }
  );
  return res.data.data;
}

export async function toggleAdminProductAvailabilityApi(
  token: string,
  id: number,
  isAvailable: boolean
): Promise<Product> {
  const res = await apiClient.patch<ApiResponse<Product>>(
    `/admin/products/${id}/availability`,
    { isAvailable },
    {
      headers: { Authorization: `Bearer ${token}` },
    }
  );
  return res.data.data;
}

export async function deleteAdminProductApi(
  token: string,
  id: number
): Promise<{ softDeleted: boolean; message: string; data: Product | null }> {
  const res = await apiClient.delete<{
    success: boolean;
    softDeleted: boolean;
    message: string;
    data: Product | null;
  }>(`/admin/products/${id}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return {
    softDeleted: res.data.softDeleted,
    message: res.data.message,
    data: res.data.data,
  };
}
