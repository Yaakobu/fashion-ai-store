// src/app/components/Hero.tsx
import Link from "next/link";
import { products } from "../lib/products";

function pickHeroImages(n = 4) {
  const wanted = ["Kurtas", "Sarees", "Dresses", "Shoes", "Bags", "Watches", "Shirts", "Heels", "Jackets & Knits"];
  const chosen: typeof products = [];
  const used = new Set<number>();
  for (const cat of wanted) {
    const p = products.find((pr) => pr.category === cat && !used.has(pr.id));
    if (p) { chosen.push(p); used.add(p.id); }
    if (chosen.length >= n) break;
  }
  for (const p of products) {
    if (chosen.length >= n) break;
    if (!used.has(p.id)) { chosen.push(p); used.add(p.id); }
  }
  return chosen.slice(0, n);
}

function Tile({ p, ratio, delay }: { p: (typeof products)[number]; ratio: string; delay: string }) {
  return (
    <Link
      href={`/product/${p.id}`}
      className="animate-floaty group block overflow-hidden rounded-2xl bg-neutral-100 shadow-xl ring-1 ring-black/5"
      style={{ animationDelay: delay }}
    >
      <div className={`${ratio} w-full overflow-hidden`}>
        <img src={p.image} alt={p.name} className="h-full w-full object-cover transition duration-700 group-hover:scale-110" />
      </div>
    </Link>
  );
}

export default function Hero() {
  const [a, b, c, d] = pickHeroImages(4);

  return (
    <section suppressHydrationWarning className="relative overflow-hidden border-b border-neutral-100 bg-gradient-to-b from-violet-50 via-rose-50/30 to-white">
      {/* Glowing background blobs */}
      <div className="animate-floaty pointer-events-none absolute -left-24 -top-16 h-72 w-72 rounded-full bg-violet-300 opacity-30 blur-3xl" />
      <div className="animate-floaty pointer-events-none absolute -right-16 top-10 h-80 w-80 rounded-full bg-fuchsia-300 opacity-30 blur-3xl" style={{ animationDelay: "-3s" }} />
      <div className="animate-floaty pointer-events-none absolute -bottom-24 left-1/3 h-72 w-72 rounded-full bg-rose-200 opacity-40 blur-3xl" style={{ animationDelay: "-6s" }} />

      <div className="relative z-10 mx-auto grid max-w-6xl items-center gap-10 px-6 py-14 lg:grid-cols-2 lg:gap-12 lg:py-20">
        {/* Copy */}
        <div className="text-center lg:text-left">
          <div className="animate-hero-in inline-flex items-center gap-2 rounded-full border border-violet-200 bg-white/70 px-4 py-1.5 text-xs uppercase tracking-[0.25em] text-violet-700 backdrop-blur">
            <span className="h-1.5 w-1.5 rounded-full bg-fuchsia-500" /> New Festive Edit
          </div>
          <h1 className="animate-hero-in mt-6 max-w-xl pb-2 font-serif text-4xl leading-[1.12] text-neutral-900 sm:text-5xl md:text-6xl">
            Dress with{" "}
            <span className="bg-gradient-to-r from-violet-600 via-fuchsia-600 to-rose-500 bg-clip-text text-transparent">
              intelligence.
            </span>
          </h1>
          <p className="animate-hero-in mx-auto mt-5 max-w-md text-lg text-neutral-500 lg:mx-0">
            Elevated essentials and festive ethnic wear — thoughtfully curated for the modern Indian wardrobe.
          </p>
          <div className="animate-hero-in mt-8 flex justify-center lg:justify-start">
            <a
              href="#shop"
              className="rounded-full bg-gradient-to-r from-violet-600 to-fuchsia-600 px-8 py-3.5 text-sm font-medium text-white shadow-lg shadow-violet-200 transition hover:brightness-110"
            >
              Shop Now
            </a>
          </div>
        </div>

        {/* Collage — 2×2 */}
        <div className="animate-hero-in mx-auto w-full max-w-md lg:max-w-none">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-4 pt-8">
              {a && <Tile p={a} ratio="aspect-[3/4]" delay="0s" />}
              {d && <Tile p={d} ratio="aspect-square" delay="1.2s" />}
            </div>
            <div className="space-y-4">
              {b && <Tile p={b} ratio="aspect-square" delay="0.6s" />}
              {c && <Tile p={c} ratio="aspect-[3/4]" delay="1.6s" />}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
