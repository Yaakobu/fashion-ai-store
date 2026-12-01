// src/app/components/AddToCartButton.tsx
"use client";
import { useState } from "react";
import type { Product } from "../lib/products";
import { useCart } from "../lib/cart";

export default function AddToCartButton({ product }: { product: Product }) {
  const { add } = useCart();
  const [added, setAdded] = useState(false);
  return (
    <button
      onClick={() => { add(product); setAdded(true); setTimeout(() => setAdded(false), 1500); }}
      className="w-full rounded-full bg-neutral-900 px-8 py-4 text-sm text-white transition hover:bg-neutral-700 md:w-auto"
    >
      {added ? "✓ Added to cart" : "Add to cart"}
    </button>
  );
}