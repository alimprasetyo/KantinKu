import React, { createContext, useContext, useEffect, useState } from 'react';
import { createOrderApi } from '../services/api';
import type { CartItem, Order } from '../types';

interface SubmitOrderInput {
  customerName: string;
  customerPhone: string;
  notes?: string;
  items: CartItem[];
}

interface OrderContextType {
  savedOrderTokens: string[];
  submitOrder: (input: SubmitOrderInput) => Promise<Order>;
  registerOrderToken: (accessToken: string) => void;
}

const OrderContext = createContext<OrderContextType | undefined>(undefined);
const ORDER_TOKENS_STORAGE_KEY = 'kantinku_order_tokens_v1';

export function OrderProvider({ children }: { children: React.ReactNode }) {
  const [savedOrderTokens, setSavedOrderTokens] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem(ORDER_TOKENS_STORAGE_KEY);
      return saved ? (JSON.parse(saved) as string[]) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(
        ORDER_TOKENS_STORAGE_KEY,
        JSON.stringify(savedOrderTokens)
      );
    } catch {
      // Abaikan error localStorage
    }
  }, [savedOrderTokens]);

  const registerOrderToken = (accessToken: string) => {
    if (!accessToken) return;
    setSavedOrderTokens((prev) =>
      prev.includes(accessToken) ? prev : [accessToken, ...prev]
    );
  };

  const submitOrder = async (input: SubmitOrderInput): Promise<Order> => {
    const order = await createOrderApi({
      customerName: input.customerName.trim(),
      customerPhone: input.customerPhone.trim(),
      notes: input.notes?.trim() || undefined,
      items: input.items.map((item) => ({
        productId: item.product.id,
        quantity: item.quantity,
      })),
    });

    if (order.accessToken) {
      registerOrderToken(order.accessToken);
    }
    return order;
  };

  return (
    <OrderContext.Provider
      value={{ savedOrderTokens, submitOrder, registerOrderToken }}
    >
      {children}
    </OrderContext.Provider>
  );
}

export function useOrders() {
  const ctx = useContext(OrderContext);
  if (!ctx) {
    throw new Error('useOrders harus digunakan di dalam OrderProvider');
  }
  return ctx;
}
