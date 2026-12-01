// src/app/components/SearchBar.tsx
"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { products } from "../lib/products";

export default function SearchBar({ className = "" }: { className?: string }) {
  const router = useRouter();
  const [q, setQ] = useState("");
  const [focused, setFocused] = useState(false);

  const query = q.trim().toLowerCase();
  const matches =
    query.length >= 2
      ? products
          .filter((p) => `${p.name} ${p.brand} ${p.category}`.toLowerCase().includes(query))
          .slice(0, 6)
      : [];
  const openList = focused && query.length >= 2;

  function go(term?: string) {
    const t = (term ?? q).trim();
    if (t) router.push(`/search?q=${encodeURIComponent(t)}`);
    setFocused(false);
  }

  return (
    <div className={`relative ${className}`}>
      <button onClick={() => go()} aria-label="Search" className="absolute left-3 top-1/2 z-10 -translate-y-1/2 text-neutral-400 hover:text-violet-600">
        <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="11" cy="11" r="7" /><path d="m21 21-4.3-4.3" />
        </svg>
      </button>
      <input
        value={q}
        onChange={(e) => setQ(e.target.value)}
        onFocus={() => setFocused(true)}
        onBlur={() => setTimeout(() => setFocused(false), 150)}
        onKeyDown={(e) => e.key === "Enter" && go()}
        placeholder="Search for products…"
        className="w-full rounded-full border border-neutral-300 bg-white py-2 pl-9 pr-3 text-sm text-neutral-900 outline-none transition placeholder:text-neutral-400 focus:border-violet-500"
      />

      {openList && (
        <div className="absolute left-0 right-0 top-full z-50 mt-2 overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-xl">
          {matches.length > 0 ? (
            <>
              {matches.map((p) => (
                <button
                  key={p.id}
                  // onMouseDown fires before input blur, so navigation isn't cancelled
                  onMouseDown={(e) => { e.preventDefault(); router.push(`/product/${p.id}`); setFocused(false); }}
                  className="flex w-full items-center gap-3 px-3 py-2 text-left transition hover:bg-neutral-50"
                >
                  <img src={p.image} alt={p.name} className="h-11 w-9 flex-none rounded object-cover" />
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-sm text-neutral-800">{p.name}</div>
                    <div className="text-xs text-neutral-400">{p.brand} · ₹{p.price.toLocaleString("en-IN")}</div>
                  </div>
                </button>
              ))}
              <button
                onMouseDown={(e) => { e.preventDefault(); go(); }}
                className="w-full border-t border-neutral-100 px-3 py-2.5 text-left text-sm font-medium text-violet-700 transition hover:bg-violet-50"
              >
                See all results for “{q.trim()}” →
              </button>
            </>
          ) : (
            <div className="px-3 py-3 text-sm text-neutral-400">No matches for “{q.trim()}”</div>
          )}
        </div>
      )}
    </div>
  );
}
