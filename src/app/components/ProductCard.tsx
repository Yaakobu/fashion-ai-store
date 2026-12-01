// src/app/components/ProductCard.tsx
"use client";
import Link from "next/link";
import type { Product } from "../lib/products";
import WishlistButton from "./WishlistButton";

export default function ProductCard({ p }: { p: Product }) {
  return (
    <div className="group relative">
      <WishlistButton id={p.id} className="absolute right-2 top-2 z-10" />
      <Link href={`/product/${p.id}`} className="block transition duration-300 hover:-translate-y-1.5">
        <div className="aspect-[3/4] w-full overflow-hidden rounded-xl bg-neutral-100 ring-1 ring-transparent transition group-hover:shadow-[0_18px_40px_-18px_rgba(124,58,237,0.5)] group-hover:ring-violet-200">
          <img src={p.image} alt={p.name} loading="lazy" className="h-full w-full object-cover transition duration-500 group-hover:scale-105" />
        </div>
        <div className="mt-3">
          <div className="text-[11px] uppercase tracking-wider text-neutral-400">{p.brand}</div>
          <div className="mt-0.5 line-clamp-1 text-sm text-neutral-800">{p.name}</div>
          <div className="mt-1 text-sm font-medium text-neutral-900">₹{p.price.toLocaleString("en-IN")}</div>
        </div>
      </Link>
    </div>
  );
}
