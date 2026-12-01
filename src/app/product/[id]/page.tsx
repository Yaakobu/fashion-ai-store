// src/app/product/[id]/page.tsx
import Link from "next/link";
import type { Metadata } from "next";
import { products } from "@/app/lib/products";
import FadeIn from "@/app/components/FadeIn";
import CartLink from "@/app/components/CartLink";
import WishlistLink from "@/app/components/WishlistLink";
import WishlistButton from "@/app/components/WishlistButton";
import ProductActions from "@/app/components/ProductActions";
import ProductCard from "@/app/components/ProductCard";

export const instant = false;

export function generateStaticParams() {
  return products.map((p) => ({ id: String(p.id) }));
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const p = products.find((pr) => String(pr.id) === id);
  if (!p) return { title: "Product not found — ShopGenie" };
  return {
    title: `${p.name} — ShopGenie`,
    description: `${p.brand} ${p.category.toLowerCase()} in ${p.color.toLowerCase()} · ₹${p.price} · ${p.usage.toLowerCase()} wear. Shop the ShopGenie edit.`,
  };
}

function ratingFor(id: number) { return Math.round((3.6 + (id % 13) / 10) * 10) / 10; }
function reviewsFor(id: number) { return 20 + (id % 480); }
function sizesFor(category: string): string[] {
  if (/Shoes|Sandals|Heels/.test(category)) return ["UK 6", "UK 7", "UK 8", "UK 9", "UK 10"];
  if (/Watches|Bags|Sunglasses|Belts|Accessories|Socks/.test(category)) return ["One Size"];
  return ["XS", "S", "M", "L", "XL"];
}

const REVIEW_NAMES = ["Aarav", "Priya", "Rahul", "Sneha", "Vikram", "Ananya", "Karan", "Meera", "Ishaan", "Diya"];
const REVIEW_TEXTS = [
  "Great quality for the price.",
  "Fit is true to size and really comfortable.",
  "Loved the fabric and the finish.",
  "Exactly as pictured — fast delivery too.",
  "Elegant and well made, would buy again.",
  "The colour looks lovely in person.",
  "Perfect for the occasion I bought it for.",
];
function buildReviews(id: number, rating: number) {
  return [0, 1, 2].map((k) => ({
    name: REVIEW_NAMES[(id + k * 4) % REVIEW_NAMES.length],
    stars: k === 0 ? Math.max(4, Math.round(rating)) : (id + k) % 6 === 0 ? 4 : 5,
    text: REVIEW_TEXTS[(id + k * 3) % REVIEW_TEXTS.length],
    when: ["2 weeks ago", "1 month ago", "3 months ago"][k],
  }));
}

function Stars({ n, className = "" }: { n: number; className?: string }) {
  return (
    <span className={`text-amber-500 ${className}`} aria-hidden>
      {"★★★★★".slice(0, n)}
      <span className="text-neutral-300">{"★★★★★".slice(n)}</span>
    </span>
  );
}

export default async function ProductPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const product = products.find((p) => String(p.id) === id);

  if (!product) {
    return (
      <main className="flex min-h-screen items-center justify-center">
        <div className="text-center">
          <p className="text-neutral-500">Product not found.</p>
          <Link href="/" className="mt-4 inline-block text-sm underline">Back to shop</Link>
        </div>
      </main>
    );
  }

  const related = products
    .filter((p) => p.id !== product.id && p.category === product.category && (p.section === product.section || p.section === "Unisex" || product.section === "Unisex"))
    .slice(0, 4);
  const rating = ratingFor(product.id);
  const reviews = reviewsFor(product.id);
  const sizes = sizesFor(product.category);
  const mrp = Math.round((product.price * 1.6) / 10) * 10;
  const discount = Math.round(((mrp - product.price) / mrp) * 100);
  const reviewList = buildReviews(product.id, rating);

  const highlights = [
    `${product.color} ${product.category.replace(/s$/, "").toLowerCase()} by ${product.brand}`,
    `Ideal for ${product.usage.toLowerCase()} wear`,
    "Regular fit · true to size",
    "Soft, breathable fabric",
    "Care: follow the instructions on the label",
  ];

  return (
    <main className="min-h-screen bg-white text-neutral-900">
      <header className="sticky top-0 z-30 border-b border-neutral-100 bg-white/80 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-5">
          <Link href="/" className="bg-gradient-to-r from-violet-600 via-fuchsia-600 to-rose-500 bg-clip-text text-lg font-semibold tracking-[0.2em] text-transparent">SHOPGENIE</Link>
          <div className="flex items-center gap-4">
            <WishlistLink />
            <CartLink />
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-6xl px-6 py-8">
        <div className="text-xs text-neutral-400">
          <Link href="/" className="hover:text-violet-700">Home</Link>
          <span className="mx-2">/</span>
          <Link href="/#shop" className="hover:text-violet-700">{product.category}</Link>
          <span className="mx-2">/</span>
          <span className="text-neutral-600">{product.name}</span>
        </div>

        <div className="mt-6 grid gap-10 md:grid-cols-2">
          <FadeIn>
            <div className="md:sticky md:top-24">
              <div className="relative aspect-[3/4] w-full overflow-hidden rounded-2xl bg-neutral-100">
                <img src={product.image} alt={product.name} className="h-full w-full object-cover" />
                <WishlistButton id={product.id} big className="absolute right-3 top-3" />
              </div>
            </div>
          </FadeIn>

          <FadeIn delay={100}>
            <div>
              <div className="text-xs uppercase tracking-widest text-neutral-400">{product.brand}</div>
              <h1 className="mt-2 font-serif text-3xl leading-snug md:text-4xl">{product.name}</h1>

              <div className="mt-3 flex items-center gap-2 text-sm">
                <Stars n={Math.round(rating)} />
                <span className="font-medium">{rating.toFixed(1)}</span>
                <span className="text-neutral-400">({reviews.toLocaleString("en-IN")} reviews)</span>
              </div>

              <div className="mt-5 flex items-end gap-3">
                <div className="text-2xl font-medium">₹{product.price.toLocaleString("en-IN")}</div>
                <div className="pb-0.5 text-sm text-neutral-400 line-through">₹{mrp.toLocaleString("en-IN")}</div>
                <div className="pb-0.5 text-sm font-medium text-green-600">{discount}% off</div>
              </div>
              <div className="mt-1 text-xs text-neutral-400">Inclusive of all taxes</div>

              <ProductActions product={product} sizes={sizes} />

              <div className="mt-8 space-y-2 rounded-2xl border border-neutral-200 p-5 text-sm">
                <div className="flex items-center justify-between">
                  <span className="text-neutral-500">Delivery</span>
                  <span className="font-medium">Free · arrives in 3–4 days</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-neutral-500">In stock</span>
                  <span className="font-medium text-green-600">Ready to ship</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-neutral-500">Returns</span>
                  <span className="font-medium">7-day easy returns</span>
                </div>
              </div>

              <div className="mt-8">
                <div className="text-sm font-medium">Product details</div>
                <ul className="mt-3 space-y-1.5 text-sm text-neutral-600">
                  {highlights.map((h) => (
                    <li key={h} className="flex gap-2">
                      <span className="mt-2 h-1 w-1 flex-none rounded-full bg-neutral-400" />
                      <span>{h}</span>
                    </li>
                  ))}
                </ul>
                <div className="mt-5 flex flex-wrap gap-2 text-xs">
                  <span className="rounded-full bg-neutral-100 px-3 py-1 text-neutral-600">{product.category}</span>
                  <span className="rounded-full bg-neutral-100 px-3 py-1 text-neutral-600">{product.color}</span>
                  <span className="rounded-full bg-neutral-100 px-3 py-1 text-neutral-600">{product.usage}</span>
                  <span className="rounded-full bg-neutral-100 px-3 py-1 text-neutral-600">{product.section}</span>
                </div>
              </div>
            </div>
          </FadeIn>
        </div>

        {/* Reviews */}
        <div className="mt-20 border-t border-neutral-100 pt-10">
          <h2 className="font-serif text-2xl">Customer reviews</h2>
          <div className="mt-2 flex items-center gap-2 text-sm">
            <Stars n={Math.round(rating)} />
            <span className="font-medium">{rating.toFixed(1)} out of 5</span>
            <span className="text-neutral-400">· {reviews.toLocaleString("en-IN")} reviews</span>
          </div>
          <div className="mt-6 grid gap-5 md:grid-cols-3">
            {reviewList.map((r, i) => (
              <div key={i} className="rounded-2xl border border-neutral-200 p-5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-violet-500 to-fuchsia-500 text-xs font-medium text-white">
                      {r.name[0]}
                    </div>
                    <span className="text-sm font-medium">{r.name}</span>
                  </div>
                  <Stars n={r.stars} className="text-xs" />
                </div>
                <p className="mt-3 text-sm text-neutral-600">{r.text}</p>
                <div className="mt-2 text-xs text-neutral-400">{r.when}</div>
              </div>
            ))}
          </div>
        </div>

        {related.length > 0 && (
          <div className="mt-20">
            <h2 className="font-serif text-2xl">You may also like</h2>
            <div className="mt-6 grid grid-cols-2 gap-5 md:grid-cols-4">
              {related.map((p) => <ProductCard key={p.id} p={p} />)}
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
