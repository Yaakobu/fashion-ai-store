// src/app/components/CartLink.tsx
"use client";
import Link from "next/link";
import { useCart } from "../lib/cart";

export default function CartLink() {
  const { count } = useCart();
  return (
    <Link href="/cart" className="text-xs uppercase tracking-widest text-neutral-600 transition hover:text-neutral-900">
      Cart{count > 0 ? ` (${count})` : ""}
    </Link>
  );
}
