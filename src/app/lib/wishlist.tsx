// src/app/lib/wishlist.tsx
"use client";
import { createContext, useContext, useEffect, useState } from "react";

type WishlistCtx = {
  ids: number[];
  has: (id: number) => boolean;
  toggle: (id: number) => void;
  remove: (id: number) => void;
  count: number;
};

const Ctx = createContext<WishlistCtx | null>(null);

export function WishlistProvider({ children }: { children: React.ReactNode }) {
  const [ids, setIds] = useState<number[]>([]);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem("wishlist");
      if (saved) setIds(JSON.parse(saved));
    } catch {}
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try { localStorage.setItem("wishlist", JSON.stringify(ids)); } catch {}
  }, [ids, hydrated]);

  const has = (id: number) => ids.includes(id);
  const toggle = (id: number) =>
    setIds((cur) => (cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id]));
  const remove = (id: number) => setIds((cur) => cur.filter((x) => x !== id));

  return (
    <Ctx.Provider value={{ ids, has, toggle, remove, count: ids.length }}>{children}</Ctx.Provider>
  );
}

export function useWishlist() {
  const c = useContext(Ctx);
  if (!c) throw new Error("useWishlist must be used inside WishlistProvider");
  return c;
}
