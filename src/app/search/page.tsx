// src/app/search/page.tsx
"use client";
import { Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { products } from "../lib/products";
import ProductCard from "../components/ProductCard";
import SearchBar from "../components/SearchBar";
import CartLink from "../components/CartLink";
import WishlistLink from "../components/WishlistLink";

function Results() {
  const q = (useSearchParams().get("q") || "").trim();
  const query = q.toLowerCase();
  const results = query
    ? products.filter((p) =>
        `${p.name} ${p.brand} ${p.category} ${p.color} ${p.usage}`.toLowerCase().includes(query)
      )
    : [];

  return (
    <div className="mx-auto max-w-6xl px-6 py-10">
      <Link href="/" className="inline-flex items-center gap-1 text-xs uppercase tracking-widest text-neutral-500 transition hover:text-violet-700">
        ← Back to shop
      </Link>
      <h1 className="mt-4 font-serif text-2xl">{q ? `Results for “${q}”` : "Search"}</h1>
      {!q && <p className="mt-1 text-sm text-neutral-400">Type something in the search bar above.</p>}

      {q && results.length === 0 ? (
        <div className="mt-10 rounded-2xl border border-neutral-200 p-10 text-center text-neutral-500">
          No matches. Try a brand, colour, or category — e.g. “blue kurta”, “watch”, or “nike”.
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-2 gap-x-5 gap-y-10 sm:grid-cols-3 lg:grid-cols-4">
          {results.map((p) => <ProductCard key={p.id} p={p} />)}
        </div>
      )}
    </div>
  );
}

export default function SearchPage() {
  return (
    <main className="min-h-screen bg-white text-neutral-900">
      <header className="sticky top-0 z-30 border-b border-neutral-100 bg-white/80 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center gap-4 px-6 py-5">
          <Link href="/" className="bg-gradient-to-r from-violet-600 via-fuchsia-600 to-rose-500 bg-clip-text text-lg font-semibold tracking-[0.2em] text-transparent">SHOPGENIE</Link>
          <div className="hidden flex-1 md:block"><SearchBar /></div>
          <div className="flex items-center gap-4">
            <WishlistLink />
            <CartLink />
          </div>
        </div>
        <div className="border-t border-neutral-100 px-6 py-3 md:hidden"><SearchBar /></div>
      </header>

      <Suspense fallback={<div className="mx-auto max-w-6xl px-6 py-10 text-sm text-neutral-400">Loading…</div>}>
        <Results />
      </Suspense>
    </main>
  );
}
