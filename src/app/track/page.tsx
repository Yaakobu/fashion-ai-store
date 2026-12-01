// src/app/track/page.tsx
"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { getOrders, cancelOrder, type Order } from "../lib/orders";
import OrderTracker from "../components/OrderTracker";

export default function TrackPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [justPlaced, setJustPlaced] = useState(false);

  useEffect(() => {
    setOrders(getOrders());
    setLoaded(true);
    if (typeof window !== "undefined" && window.location.search.includes("placed=1")) setJustPlaced(true);
  }, []);

  function handleCancel(id: string) {
    if (typeof window !== "undefined" && !window.confirm("Cancel this order?")) return;
    cancelOrder(id);
    setOrders(getOrders());
  }

  const fmtDate = (ms: number) =>
    new Date(ms).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });

  const latest = orders[0];
  const previous = orders.slice(1);

  return (
    <main className="min-h-screen bg-white text-neutral-900">
      <header className="sticky top-0 z-30 border-b border-neutral-100 bg-white/80 backdrop-blur">
        <div className="mx-auto flex max-w-3xl items-center justify-between px-6 py-5">
          <Link href="/" className="text-lg font-semibold tracking-[0.2em]">SHOPGENIE</Link>
          <Link href="/" className="text-xs uppercase tracking-widest text-neutral-600 transition hover:text-neutral-900">← Keep shopping</Link>
        </div>
      </header>

      <div className="mx-auto max-w-3xl px-6 py-14">
        {!loaded ? (
          <p className="text-sm text-neutral-400">Loading…</p>
        ) : !latest ? (
          <>
            <h1 className="font-serif text-3xl">Your orders</h1>
            <div className="mt-8 rounded-2xl border border-neutral-200 p-10 text-center">
              <p className="text-neutral-500">You have no orders yet.</p>
              <Link href="/" className="mt-6 inline-block rounded-full bg-neutral-900 px-6 py-3 text-sm text-white transition hover:bg-neutral-700">
                Start shopping
              </Link>
            </div>
          </>
        ) : (
          <>
            {/* Latest order */}
            {justPlaced && latest.status === "active" ? (
              <div className="text-center">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-green-500 text-2xl text-white">✓</div>
                <h1 className="mt-5 font-serif text-3xl">Order confirmed</h1>
                <p className="mt-2 text-neutral-500">Thanks for shopping with ShopGenie. A confirmation has been sent to your email.</p>
              </div>
            ) : (
              <h1 className="font-serif text-3xl">Your orders</h1>
            )}

            <div className="mt-8">
              {latest.status === "active" ? (
                <>
                  <OrderTracker order={latest} currentStep={0} />
                  <div className="mt-4 text-center">
                    <button
                      onClick={() => handleCancel(latest.id)}
                      className="rounded-full border border-neutral-300 px-6 py-2.5 text-sm text-neutral-700 transition hover:border-red-400 hover:text-red-600"
                    >
                      Cancel order
                    </button>
                  </div>
                </>
              ) : (
                <div className="rounded-2xl border border-neutral-200 p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="text-xs uppercase tracking-widest text-neutral-400">Order {latest.id}</div>
                      <div className="mt-1 text-sm text-neutral-500">{fmtDate(latest.placedAt)} · ₹{latest.total.toLocaleString("en-IN")}</div>
                    </div>
                    <span className="rounded-full bg-red-50 px-3 py-1 text-xs font-medium text-red-600">Cancelled</span>
                  </div>
                </div>
              )}
            </div>

            {/* Previous orders */}
            {previous.length > 0 && (
              <div className="mt-12">
                <div className="text-sm font-medium text-neutral-700">Order history</div>
                <div className="mt-4 space-y-3">
                  {previous.map((o) => (
                    <div key={o.id} className="flex items-center justify-between rounded-xl border border-neutral-200 px-5 py-4">
                      <div>
                        <div className="text-sm font-medium">{o.id}</div>
                        <div className="mt-0.5 text-xs text-neutral-400">
                          {fmtDate(o.placedAt)} · {o.itemCount} item{o.itemCount === 1 ? "" : "s"} · ₹{o.total.toLocaleString("en-IN")}
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        {o.status === "active" ? (
                          <>
                            <span className="rounded-full bg-green-50 px-3 py-1 text-xs font-medium text-green-600">Active</span>
                            <button
                              onClick={() => handleCancel(o.id)}
                              className="text-xs text-neutral-400 transition hover:text-red-600"
                            >
                              Cancel
                            </button>
                          </>
                        ) : (
                          <span className="rounded-full bg-red-50 px-3 py-1 text-xs font-medium text-red-600">Cancelled</span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="mt-12 text-center">
              <Link href="/" className="rounded-full bg-neutral-900 px-7 py-3 text-sm text-white transition hover:bg-neutral-700">
                Continue shopping
              </Link>
            </div>
          </>
        )}
      </div>
    </main>
  );
}
