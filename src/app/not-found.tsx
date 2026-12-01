// src/app/not-found.tsx
import Link from "next/link";

export default function NotFound() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-gradient-to-b from-violet-50 to-white px-6 text-center">
      <div className="text-6xl">🛍️</div>
      <div className="mt-6 bg-gradient-to-r from-violet-600 via-fuchsia-600 to-rose-500 bg-clip-text font-serif text-5xl text-transparent">404</div>
      <h1 className="mt-3 font-serif text-2xl text-neutral-900">Page not found</h1>
      <p className="mt-3 max-w-sm text-neutral-500">The page you’re looking for doesn’t exist or may have moved.</p>
      <Link href="/" className="mt-8 rounded-full bg-gradient-to-r from-violet-600 to-fuchsia-600 px-7 py-3 text-sm text-white transition hover:brightness-110">
        Back to shop
      </Link>
    </main>
  );
}
