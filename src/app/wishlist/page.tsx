// src/app/wishlist/page.tsx
"use client";
import Link from "next/link";
import { useWishlist } from "../lib/wishlist";
import { products } from "../lib/products";
import ProductCard from "../components/ProductCard";
import CartLink from "../components/CartLink";

export default function WishlistPage() {
  const { ids } = useWishlist();
  const items = products.filter((p) => ids.includes(p.id));

  return (
    <main className="min-h-screen bg-white text-neutral-900">
      <header className="sticky top-0 z-30 border-b border-neutral-100 bg-white/80 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-5">
          <Link href="/" className="bg-gradient-to-r from-violet-600 via-fuchsia-600 to-rose-500 bg-clip-text text-lg font-semibold tracking-[0.2em] text-transparent">SHOPGENIE</Link>
          <div className="flex items-center gap-5">
            <Link href="/" className="text-xs uppercase tracking-widest text-neutral-600 transition hover:text-neutral-900">← Keep shopping</Link>
            <CartLink />
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-6xl px-6 py-12">
        <h1 className="font-serif text-4xl">Your wishlist</h1>

        {items.length === 0 ? (
          <div className="mt-10 rounded-2xl border border-neutral-200 p-12 text-center">
            <div className="text-4xl">🤍</div>
            <p className="mt-4 text-neutral-500">No saved items yet. Tap the heart on any product to save it here.</p>
            <Link href="/" className="mt-6 inline-block rounded-full bg-gradient-to-r from-violet-600 to-fuchsia-600 px-6 py-3 text-sm text-white transition hover:brightness-110">
              Browse the edit
            </Link>
          </div>
        ) : (
          <>
            <div className="mt-8 grid grid-cols-2 gap-x-5 gap-y-10 sm:grid-cols-3 lg:grid-cols-4">
              {items.map((p) => <ProductCard key={p.id} p={p} />)}
            </div>
          </>
        )}
      </div>
    </main>
  );
}
