"use client";

import React, { createContext, useContext, useState, useCallback, useMemo } from "react";
import type { PizzaFlavor } from "@/data/pizzas";

export interface CartItem {
  pizza: PizzaFlavor;
  quantity: number;
}

export type HeaderTone = "dark" | "light";

interface CartContextValue {
  items: CartItem[];
  isDrawerOpen: boolean;
  openDrawer: () => void;
  closeDrawer: () => void;
  toggleDrawer: () => void;
  addItem: (pizza: PizzaFlavor, openOnAdd?: boolean) => void;
  updateQty: (pizzaId: string, delta: number) => void;
  removeItem: (pizzaId: string) => void;
  clearCart: () => void;
  subtotal: number;
  totalItems: number;
  heroIsLight: boolean;
  setHeroIsLight: (val: boolean) => void;
  storyIsUnderHeader: boolean;
  setStoryIsUnderHeader: (val: boolean) => void;
  menuIsUnderHeader: boolean;
  setMenuIsUnderHeader: (val: boolean) => void;
  headerTone: HeaderTone;
}

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [heroIsLight, setHeroIsLight] = useState(false);
  const [storyIsUnderHeader, setStoryIsUnderHeader] = useState(false);
  const [menuIsUnderHeader, setMenuIsUnderHeader] = useState(false);

  const openDrawer = useCallback(() => setIsDrawerOpen(true), []);
  const closeDrawer = useCallback(() => setIsDrawerOpen(false), []);
  const toggleDrawer = useCallback(() => setIsDrawerOpen((prev) => !prev), []);

  const addItem = useCallback((pizza: PizzaFlavor, openOnAdd = true) => {
    setItems((prev) => {
      const existing = prev.find((item) => item.pizza.id === pizza.id);
      if (existing) {
        return prev.map((item) =>
          item.pizza.id === pizza.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }
      return [...prev, { pizza, quantity: 1 }];
    });
    if (openOnAdd) {
      setIsDrawerOpen(true);
    }
  }, []);

  const updateQty = useCallback((pizzaId: string, delta: number) => {
    setItems((prev) =>
      prev
        .map((item) =>
          item.pizza.id === pizzaId
            ? { ...item, quantity: item.quantity + delta }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  }, []);

  const removeItem = useCallback((pizzaId: string) => {
    setItems((prev) => prev.filter((item) => item.pizza.id !== pizzaId));
  }, []);

  const clearCart = useCallback(() => {
    setItems([]);
  }, []);

  const subtotal = useMemo(
    () => items.reduce((sum, item) => sum + item.pizza.price * item.quantity, 0),
    [items]
  );

  const totalItems = useMemo(
    () => items.reduce((sum, item) => sum + item.quantity, 0),
    [items]
  );

  const headerTone: HeaderTone =
    heroIsLight || storyIsUnderHeader ? "light" : "dark";

  const value = useMemo(
    () => ({
      items,
      isDrawerOpen,
      openDrawer,
      closeDrawer,
      toggleDrawer,
      addItem,
      updateQty,
      removeItem,
      clearCart,
      subtotal,
      totalItems,
      heroIsLight,
      setHeroIsLight,
      storyIsUnderHeader,
      setStoryIsUnderHeader,
      menuIsUnderHeader,
      setMenuIsUnderHeader,
      headerTone,
    }),
    [
      items,
      isDrawerOpen,
      openDrawer,
      closeDrawer,
      toggleDrawer,
      addItem,
      updateQty,
      removeItem,
      clearCart,
      subtotal,
      totalItems,
      heroIsLight,
      storyIsUnderHeader,
      menuIsUnderHeader,
      headerTone,
    ]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error("useCart must be used inside a CartProvider");
  }
  return ctx;
}
