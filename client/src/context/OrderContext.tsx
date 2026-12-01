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
  savedOrderIds: number[];
  submitOrder: (input: SubmitOrderInput) => Promise<Order>;
  registerOrderId: (orderId: number) => void;
}

const OrderContext = createContext<OrderContextType | undefined>(undefined);
const ORDER_IDS_STORAGE_KEY = 'kantinku_order_ids_v1';

export function OrderProvider({ children }: { children: React.ReactNode }) {
  const [savedOrderIds, setSavedOrderIds] = useState<number[]>(() => {
    try {
      const saved = localStorage.getItem(ORDER_IDS_STORAGE_KEY);
      return saved ? (JSON.parse(saved) as number[]) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(
        ORDER_IDS_STORAGE_KEY,
        JSON.stringify(savedOrderIds)
      );
    } catch {
      // Abaikan error localStorage
    }
  }, [savedOrderIds]);

  const registerOrderId = (orderId: number) => {
    setSavedOrderIds((prev) =>
      prev.includes(orderId) ? prev : [orderId, ...prev]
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

    registerOrderId(order.id);
    return order;
  };

  return (
    <OrderContext.Provider
      value={{ savedOrderIds, submitOrder, registerOrderId }}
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
