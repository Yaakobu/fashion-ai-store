// src/app/components/ProductActions.tsx
"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import type { Product } from "../lib/products";
import { useCart } from "../lib/cart";

export default function ProductActions({ product, sizes }: { product: Product; sizes: string[] }) {
  const { add } = useCart();
  const router = useRouter();
  const [size, setSize] = useState(sizes.length === 1 ? sizes[0] : "");
  const [added, setAdded] = useState(false);

  function handleAdd() {
    add(product);
    setAdded(true);
    setTimeout(() => setAdded(false), 1500);
  }
  function handleBuy() {
    add(product);
    router.push("/cart");
  }

  return (
    <div>
      {sizes.length > 1 && (
        <div className="mt-6">
          <div className="text-xs uppercase tracking-widest text-neutral-400">Select size</div>
          <div className="mt-3 flex flex-wrap gap-2">
            {sizes.map((s) => (
              <button
                key={s}
                onClick={() => setSize(s)}
                className={`min-w-[3rem] rounded-full border px-4 py-2 text-sm transition ${
                  size === s
                    ? "border-transparent bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white shadow-md"
                    : "border-neutral-300 text-neutral-700 hover:border-violet-400 hover:text-violet-700"
                }`}
              >
                {s}
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="mt-8 flex flex-col gap-3 sm:flex-row">
        <button
          onClick={handleAdd}
          className="flex-1 rounded-full border border-violet-300 px-8 py-4 text-sm text-violet-700 transition hover:bg-violet-50"
        >
          {added ? "✓ Added to cart" : "Add to cart"}
        </button>
        <button onClick={handleBuy} className="flex-1 rounded-full bg-gradient-to-r from-violet-600 to-fuchsia-600 px-8 py-4 text-sm font-medium text-white shadow-lg transition hover:brightness-110">
          Buy now
        </button>
      </div>
    </div>
  );
}
