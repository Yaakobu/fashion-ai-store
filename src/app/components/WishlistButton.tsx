// src/app/components/WishlistButton.tsx
"use client";
import { useWishlist } from "../lib/wishlist";

export default function WishlistButton({ id, className = "", big = false }: { id: number; className?: string; big?: boolean }) {
  const { has, toggle } = useWishlist();
  const active = has(id);
  const size = big ? "h-11 w-11" : "h-8 w-8";
  const icon = big ? "h-5 w-5" : "h-4 w-4";
  return (
    <button
      onClick={(e) => { e.preventDefault(); e.stopPropagation(); toggle(id); }}
      aria-label={active ? "Remove from wishlist" : "Add to wishlist"}
      aria-pressed={active}
      className={`flex ${size} items-center justify-center rounded-full border bg-white/90 shadow-sm backdrop-blur transition hover:scale-110 ${
        active ? "border-rose-200 text-rose-500" : "border-neutral-200 text-neutral-400 hover:text-rose-400"
      } ${className}`}
    >
      <svg viewBox="0 0 24 24" className={icon} fill={active ? "currentColor" : "none"} stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.6l-1-1a5.5 5.5 0 0 0-7.8 7.8l1 1L12 21l7.8-7.6 1-1a5.5 5.5 0 0 0 0-7.8z" />
      </svg>
    </button>
  );
}
