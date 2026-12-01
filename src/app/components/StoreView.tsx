// src/app/components/StoreView.tsx
"use client";
import { useMemo, useState } from "react";
import { products } from "../lib/products";
import FadeIn from "./FadeIn";
import ProductCard from "./ProductCard";

const sections = ["All", "Men", "Women"];

const CAT_ICON: Record<string, string> = {
  All: "🛍️", Kurtas: "👚", Kurtis: "👚", Sarees: "🥻", "Ethnic Wear": "✨",
  Shirts: "👔", "T-Shirts": "👕", Jeans: "👖", Trousers: "👖", Shorts: "🩳",
  Dresses: "👗", Tops: "👚", "Jackets & Knits": "🧥", Shoes: "👟", Sandals: "🩴",
  Heels: "👠", Watches: "⌚", Bags: "👜", Sunglasses: "🕶️", Belts: "🎗️",
  Socks: "🧦", Accessories: "🎀",
};
const iconFor = (c: string) => CAT_ICON[c] || "🏷️";

const PRICE_RANGES = [
  { label: "All prices", min: 0, max: Infinity },
  { label: "Under ₹1,000", min: 0, max: 1000 },
  { label: "₹1,000 – ₹2,000", min: 1000, max: 2000 },
  { label: "₹2,000 – ₹3,000", min: 2000, max: 3000 },
  { label: "Over ₹3,000", min: 3000, max: Infinity },
];

const SORTS = ["Featured", "Price: Low to High", "Price: High to Low", "Name: A–Z"];

function sectionOf(gender: string): string[] {
  const g = (gender || "").toLowerCase();
  if (g === "men") return ["Men"];
  if (g === "women") return ["Women"];
  if (g === "boys" || g === "girls") return ["Kids"];
  return ["Men", "Women"];
}

function Dropdown({ ariaLabel, value, onChange, children }: {
  ariaLabel: string; value: string; onChange: (v: string) => void; children: React.ReactNode;
}) {
  return (
    <div className="relative">
      <select
        aria-label={ariaLabel}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="cursor-pointer appearance-none rounded-full border border-neutral-300 bg-white py-2 pl-4 pr-9 text-sm text-neutral-700 outline-none transition hover:border-violet-400 focus:border-violet-500"
      >
        {children}
      </select>
      <svg viewBox="0 0 24 24" className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="m6 9 6 6 6-6" />
      </svg>
    </div>
  );
}

export default function StoreView() {
  const [section, setSection] = useState("All");
  const [category, setCategory] = useState("All");
  const [priceIdx, setPriceIdx] = useState(0);
  const [sort, setSort] = useState(SORTS[0]);

  const inSection = (p: (typeof products)[number]) =>
    section === "All" || sectionOf(p.gender).includes(section);

  const pool = useMemo(() => products.filter(inSection), [section]);

  const categories = useMemo(() => {
    const set = new Set(pool.map((p) => p.category));
    const PRIORITY = ["Kurtas", "Kurtis", "Sarees", "Ethnic Wear"];
    const front = PRIORITY.filter((c) => set.has(c));
    const rest = Array.from(set).filter((c) => !PRIORITY.includes(c)).sort();
    return ["All", ...front, ...rest];
  }, [pool]);

  const visible = useMemo(() => {
    const { min, max } = PRICE_RANGES[priceIdx];
    let list = pool.filter(
      (p) => (category === "All" || p.category === category) && p.price >= min && p.price < max
    );
    if (sort === "Price: Low to High") list = [...list].sort((a, b) => a.price - b.price);
    else if (sort === "Price: High to Low") list = [...list].sort((a, b) => b.price - a.price);
    else if (sort === "Name: A–Z") list = [...list].sort((a, b) => a.name.localeCompare(b.name));
    return list;
  }, [pool, category, priceIdx, sort]);

  return (
    <div className="mx-auto max-w-6xl px-6 py-14">
      <div className="text-center">
        <div className="text-xs uppercase tracking-[0.3em] text-violet-600">The Edit</div>
        <h2 className="mt-3 font-serif text-3xl md:text-4xl">Shop the collection</h2>
      </div>

      {/* Section tabs */}
      <div className="mt-8 flex justify-center gap-8">
        {sections.map((s) => (
          <button
            key={s}
            onClick={() => { setSection(s); setCategory("All"); }}
            className={`pb-2 text-sm tracking-wide transition ${
              section === s ? "border-b-2 border-violet-600 font-medium text-neutral-900" : "text-neutral-400 hover:text-violet-700"
            }`}
          >
            {s.toUpperCase()}
          </button>
        ))}
      </div>

      {/* Filter toolbar (dropdowns) */}
      <div className="mt-8 flex flex-wrap items-center justify-center gap-3 sm:justify-between">
        <div className="flex flex-wrap items-center gap-3">
          <Dropdown ariaLabel="Filter by category" value={category} onChange={setCategory}>
            {categories.map((c) => (
              <option key={c} value={c}>
                {iconFor(c)} {c === "All" ? "All categories" : c}
              </option>
            ))}
          </Dropdown>
          <Dropdown ariaLabel="Filter by price" value={String(priceIdx)} onChange={(v) => setPriceIdx(Number(v))}>
            {PRICE_RANGES.map((r, i) => <option key={r.label} value={i}>{r.label}</option>)}
          </Dropdown>
        </div>
        <div className="flex items-center gap-2 text-sm text-neutral-500">
          <span className="hidden sm:inline">Sort</span>
          <Dropdown ariaLabel="Sort products" value={sort} onChange={setSort}>
            {SORTS.map((s) => <option key={s}>{s}</option>)}
          </Dropdown>
        </div>
      </div>

      {/* Grid */}
      <div className="mt-10">
        {visible.length === 0 ? (
          <div className="py-16 text-center text-sm text-neutral-400">No pieces match these filters.</div>
        ) : (
          <div className="grid grid-cols-2 gap-x-5 gap-y-10 sm:grid-cols-3 lg:grid-cols-4">
            {visible.map((p, i) => (
              <FadeIn key={p.id} delay={(i % 8) * 50}>
                <ProductCard p={p} />
              </FadeIn>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
