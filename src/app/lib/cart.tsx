// src/app/lib/cart.tsx
"use client";
import { createContext, useContext, useEffect, useState } from "react";
import type { Product } from "./products";

export type CartItem = Product & { qty: number };

type CartCtx = {
  items: CartItem[];
  add: (p: Product) => void;
  remove: (id: number) => void;
  setQty: (id: number, qty: number) => void;
  clear: () => void;
  count: number;
  total: number;
};

const Ctx = createContext<CartCtx | null>(null);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  // becomes true only AFTER we've loaded the saved cart, so the save
  // effect below can't overwrite localStorage with the empty start value.
  const [hydrated, setHydrated] = useState(false);

  // load saved cart on first render
  useEffect(() => {
    try {
      const saved = localStorage.getItem("cart");
      if (saved) setItems(JSON.parse(saved));
    } catch {}
    setHydrated(true);
  }, []);

  // save whenever it changes — but only once the initial load is done
  useEffect(() => {
    if (!hydrated) return;
    try { localStorage.setItem("cart", JSON.stringify(items)); } catch {}
  }, [items, hydrated]);

  const add = (p: Product) =>
    setItems((cur) => {
      const found = cur.find((i) => i.id === p.id);
      if (found) return cur.map((i) => (i.id === p.id ? { ...i, qty: i.qty + 1 } : i));
      return [...cur, { ...p, qty: 1 }];
    });

  const remove = (id: number) => setItems((cur) => cur.filter((i) => i.id !== id));
  const setQty = (id: number, qty: number) =>
    setItems((cur) => cur.map((i) => (i.id === id ? { ...i, qty: Math.max(1, qty) } : i)));
  const clear = () => setItems([]);

  const count = items.reduce((n, i) => n + i.qty, 0);
  const total = items.reduce((n, i) => n + i.qty * i.price, 0);

  return <Ctx.Provider value={{ items, add, remove, setQty, clear, count, total }}>{children}</Ctx.Provider>;
}

export function useCart() {
  const c = useContext(Ctx);
  if (!c) throw new Error("useCart must be used inside CartProvider");
  return c;
}
