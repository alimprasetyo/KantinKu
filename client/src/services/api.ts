import axios from 'axios';
import type { Category, Order, Product } from '../types';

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

export async function fetchOrdersApi(params?: {
  ids?: string;
  phone?: string;
  code?: string;
}): Promise<Order[]> {
  const res = await apiClient.get<ApiResponse<Order[]>>('/orders', {
    params,
  });
  return res.data.data;
}

export async function fetchOrderByIdApi(id: number): Promise<Order> {
  const res = await apiClient.get<ApiResponse<Order>>(`/orders/${id}`);
  return res.data.data;
}
