"use client";

import React, { createContext, useContext, useState, useEffect, useCallback, useMemo } from "react";
import { ConfirmedOrder } from "@/types/cart";

const ORDER_STORAGE_KEY = "vero_active_confirmed_order_v1";

interface OrderContextValue {
  latestOrder: ConfirmedOrder | null;
  setConfirmedOrder: (order: ConfirmedOrder) => void;
  clearLatestOrder: () => void;
  isOrderLoaded: boolean;
}

const OrderContext = createContext<OrderContextValue | null>(null);

export function useOrder(): OrderContextValue {
  const context = useContext(OrderContext);
  if (!context) {
    throw new Error("useOrder must be used within an OrderProvider");
  }
  return context;
}

export function OrderProvider({ children }: { children: React.ReactNode }) {
  const [latestOrder, setLatestOrderState] = useState<ConfirmedOrder | null>(null);
  const [isOrderLoaded, setIsOrderLoaded] = useState(false);

  // Hydrate order from sessionStorage or localStorage
  useEffect(() => {
    try {
      const stored = sessionStorage.getItem(ORDER_STORAGE_KEY) || localStorage.getItem(ORDER_STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored) as ConfirmedOrder;
        if (parsed && parsed.orderReference) {
          setLatestOrderState(parsed);
        }
      }
    } catch (err) {
      console.warn("Could not retrieve stored VÉRO order:", err);
    } finally {
      setIsOrderLoaded(true);
    }
  }, []);

  const setConfirmedOrder = useCallback((order: ConfirmedOrder) => {
    setLatestOrderState(order);
    try {
      const serialized = JSON.stringify(order);
      sessionStorage.setItem(ORDER_STORAGE_KEY, serialized);
      localStorage.setItem(ORDER_STORAGE_KEY, serialized);
    } catch (err) {
      console.warn("Could not persist VÉRO order:", err);
    }
  }, []);

  const clearLatestOrder = useCallback(() => {
    setLatestOrderState(null);
    try {
      sessionStorage.removeItem(ORDER_STORAGE_KEY);
      localStorage.removeItem(ORDER_STORAGE_KEY);
    } catch (err) {
      console.warn("Could not clear stored VÉRO order:", err);
    }
  }, []);

  const value = useMemo(
    () => ({
      latestOrder,
      setConfirmedOrder,
      clearLatestOrder,
      isOrderLoaded,
    }),
    [latestOrder, setConfirmedOrder, clearLatestOrder, isOrderLoaded]
  );

  return <OrderContext.Provider value={value}>{children}</OrderContext.Provider>;
}
