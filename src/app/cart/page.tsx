// src/app/cart/page.tsx
"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCart } from "../lib/cart";
import { addOrder } from "../lib/orders";

export default function CartPage() {
  const { items, remove, setQty, total, clear, count } = useCart();
  const router = useRouter();

  function placeOrder() {
    const d = new Date();
    d.setDate(d.getDate() + 4);
    addOrder({
      id: "SG-" + Math.floor(100000 + Math.random() * 900000),
      eta: d.toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short" }),
      placedAt: Date.now(),
      itemCount: count,
      total,
    });
    clear();
    router.push("/track?placed=1");
  }

  return (
    <main className="min-h-screen bg-white text-neutral-900">
      <header className="sticky top-0 z-30 border-b border-neutral-100 bg-white/80 backdrop-blur">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-5">
          <Link href="/" className="text-lg font-semibold tracking-[0.2em]">SHOPGENIE</Link>
          <div className="flex items-center gap-5">
            <Link href="/track" className="text-xs uppercase tracking-widest text-neutral-600 transition hover:text-neutral-900">Track</Link>
            <Link href="/" className="text-xs uppercase tracking-widest text-neutral-600 transition hover:text-neutral-900">← Keep shopping</Link>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-5xl px-6 py-12">
        <h1 className="font-serif text-4xl">Your bag</h1>

        {items.length === 0 ? (
          <div className="mt-10 text-neutral-500">
            Your bag is empty. <Link href="/" className="underline">Browse the edit →</Link>
          </div>
        ) : (
          <div className="mt-10 grid gap-10 lg:grid-cols-3">
            {/* Items */}
            <div className="lg:col-span-2">
              {items.map((it) => (
                <div key={it.id} className="flex gap-4 border-b border-neutral-100 py-5">
                  <img src={it.image} alt={it.name} className="h-28 w-20 rounded-lg object-cover" />
                  <div className="flex flex-1 flex-col">
                    <div className="text-xs uppercase tracking-wider text-neutral-400">{it.brand}</div>
                    <div className="text-sm">{it.name}</div>
                    <div className="mt-1 text-sm font-medium">₹{it.price.toLocaleString("en-IN")}</div>
                    <div className="mt-auto flex items-center gap-3">
                      <div className="flex items-center rounded-full border border-neutral-300">
                        <button onClick={() => setQty(it.id, it.qty - 1)} className="px-3 py-1 text-neutral-500">−</button>
                        <span className="w-6 text-center text-sm">{it.qty}</span>
                        <button onClick={() => setQty(it.id, it.qty + 1)} className="px-3 py-1 text-neutral-500">+</button>
                      </div>
                      <button onClick={() => remove(it.id)} className="text-xs text-neutral-400 hover:text-red-500">Remove</button>
                    </div>
                  </div>
                  <div className="text-sm font-medium">₹{(it.price * it.qty).toLocaleString("en-IN")}</div>
                </div>
              ))}
              <button onClick={clear} className="mt-4 text-xs text-neutral-400 hover:text-neutral-700">Clear bag</button>
            </div>

            {/* Summary */}
            <div className="h-fit rounded-2xl border border-neutral-200 p-6">
              <div className="text-sm text-neutral-500">Summary</div>
              <div className="mt-4 flex justify-between text-sm">
                <span>Items ({count})</span>
                <span>₹{total.toLocaleString("en-IN")}</span>
              </div>
              <div className="mt-2 flex justify-between text-sm">
                <span>Shipping</span>
                <span className="text-green-600">Free</span>
              </div>
              <div className="mt-4 flex justify-between border-t border-neutral-100 pt-4 text-base font-medium">
                <span>Total</span>
                <span>₹{total.toLocaleString("en-IN")}</span>
              </div>
              <button
                onClick={placeOrder}
                className="mt-6 w-full rounded-full bg-neutral-900 px-6 py-3 text-sm text-white transition hover:bg-neutral-700"
              >
                Checkout
              </button>
              <p className="mt-3 text-center text-[11px] text-neutral-400">Demo checkout — no real payment</p>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
