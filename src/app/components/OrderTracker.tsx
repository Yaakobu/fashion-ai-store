// src/app/components/OrderTracker.tsx
"use client";
import type { Order } from "../lib/orders";

const STEPS = ["Ordered", "Packed", "Shipped", "Out for delivery", "Delivered"];

export default function OrderTracker({ order, currentStep = 0 }: { order: Order; currentStep?: number }) {
  return (
    <div>
      {/* Order meta */}
      <div className="flex flex-col gap-3 rounded-2xl border border-neutral-200 p-6 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="text-xs uppercase tracking-widest text-neutral-400">Order number</div>
          <div className="mt-1 font-medium">{order.id}</div>
        </div>
        <div>
          <div className="text-xs uppercase tracking-widest text-neutral-400">Items</div>
          <div className="mt-1 font-medium">{order.itemCount} · ₹{order.total.toLocaleString("en-IN")}</div>
        </div>
        <div className="sm:text-right">
          <div className="text-xs uppercase tracking-widest text-neutral-400">Estimated delivery</div>
          <div className="mt-1 font-medium">{order.eta}</div>
        </div>
      </div>

      {/* Timeline */}
      <div className="mt-6 rounded-2xl border border-neutral-200 p-6">
        <div className="text-sm font-medium">Track your order</div>
        <div className="mt-6 flex items-start justify-between">
          {STEPS.map((label, i) => {
            const done = i <= currentStep;
            return (
              <div key={label} className="relative flex flex-1 flex-col items-center text-center">
                {i < STEPS.length - 1 && (
                  <span className={`absolute left-1/2 top-3 h-0.5 w-full ${i < currentStep ? "bg-neutral-900" : "bg-neutral-200"}`} />
                )}
                <span
                  className={`relative z-10 flex h-6 w-6 items-center justify-center rounded-full border text-[11px] ${
                    done ? "border-neutral-900 bg-neutral-900 text-white" : "border-neutral-300 bg-white text-neutral-400"
                  }`}
                >
                  {done ? "✓" : i + 1}
                </span>
                <span className={`mt-2 max-w-[4.5rem] text-[11px] leading-tight ${done ? "text-neutral-900" : "text-neutral-400"}`}>
                  {label}
                </span>
              </div>
            );
          })}
        </div>
        <p className="mt-6 text-center text-[11px] text-neutral-400">
          Demo tracking — your order is confirmed and being prepared.
        </p>
      </div>
    </div>
  );
}
