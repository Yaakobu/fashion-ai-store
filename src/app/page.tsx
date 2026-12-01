// src/app/page.tsx
import Link from "next/link";
import CartLink from "./components/CartLink";
import WishlistLink from "./components/WishlistLink";
import SearchBar from "./components/SearchBar";
import Hero from "./components/Hero";
import StoreView from "./components/StoreView";
import ChatWidget from "./components/ChatWidget";
import VisualSearch from "./components/VisualSearch";

const FEATURES = [
  { title: "Conversational styling", body: "Tell our AI stylist an occasion, a budget or a vibe and get picks from our real catalogue, in plain language.", from: "from-violet-500", to: "to-fuchsia-500", icon: "M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" },
  { title: "Search by photo", body: "Seen something you love? Upload a photo and our visual search finds the closest matches using on-device AI.", from: "from-fuchsia-500", to: "to-rose-500", icon: "M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2zM12 17a4 4 0 1 0 0-8 4 4 0 0 0 0 8z" },
  { title: "A curated Indian edit", body: "From kurtas and sarees to everyday staples — a tightly edited mix of ethnic and contemporary pieces, priced in ₹.", from: "from-rose-500", to: "to-amber-500", icon: "M20 7h-4V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2H4a1 1 0 0 0-1 1v11a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V8a1 1 0 0 0-1-1zM10 5h4v2h-4z" },
];

export default function Home() {
  return (
    <main className="min-h-screen bg-white text-neutral-900">
      {/* Announcement bar */}
      <div className="bg-gradient-to-r from-violet-600 via-fuchsia-600 to-rose-500 px-4 py-2 text-center text-[11px] uppercase tracking-[0.25em] text-white">
        ✦ Free shipping across India · Styled by AI
      </div>

      {/* Header */}
      <header className="sticky top-0 z-30 border-b border-neutral-100 bg-white/80 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center gap-4 px-6 py-5">
          <Link href="/" className="bg-gradient-to-r from-violet-600 via-fuchsia-600 to-rose-500 bg-clip-text text-lg font-semibold tracking-[0.2em] text-transparent">SHOPGENIE</Link>
          <div className="hidden flex-1 md:block"><SearchBar /></div>
          <nav className="hidden gap-6 text-xs uppercase tracking-widest text-neutral-500 lg:flex">
            <a className="transition hover:text-violet-700" href="#shop">Shop</a>
            <a className="transition hover:text-violet-700" href="#about">About</a>
          </nav>
          <div className="flex items-center gap-4">
            <WishlistLink />
            <CartLink />
          </div>
        </div>
        <div className="border-t border-neutral-100 px-6 py-3 md:hidden"><SearchBar /></div>
      </header>

      {/* Hero */}
      <Hero />

      {/* Shop */}
      <section id="shop" className="scroll-mt-28">
        <StoreView />
      </section>

      {/* About */}
      <section id="about" className="relative scroll-mt-28 overflow-hidden border-t border-neutral-100 bg-gradient-to-b from-white to-violet-50/50">
        <div className="mx-auto max-w-6xl px-6 py-20">
          <div className="text-center">
            <div className="text-xs uppercase tracking-[0.3em] text-violet-600">Why ShopGenie</div>
            <h2 className="mx-auto mt-4 max-w-2xl font-serif text-3xl leading-snug md:text-4xl">
              Shopping that <span className="bg-gradient-to-r from-violet-600 via-fuchsia-600 to-rose-500 bg-clip-text text-transparent">understands</span> what you mean.
            </h2>
          </div>

          <div className="mt-14 grid gap-6 md:grid-cols-3">
            {FEATURES.map((f) => (
              <div key={f.title} className="group rounded-3xl border border-neutral-100 bg-white p-8 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl">
                <div className={`flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br ${f.from} ${f.to} text-white shadow-md`}>
                  <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
                    <path d={f.icon} />
                  </svg>
                </div>
                <div className="mt-5 font-serif text-xl">{f.title}</div>
                <p className="mt-3 text-sm leading-relaxed text-neutral-500">{f.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-neutral-100 bg-white">
        <div className="mx-auto grid max-w-6xl gap-10 px-6 py-14 sm:grid-cols-2 md:grid-cols-4">
          <div className="sm:col-span-2 md:col-span-1">
            <div className="bg-gradient-to-r from-violet-600 via-fuchsia-600 to-rose-500 bg-clip-text text-lg font-semibold tracking-[0.2em] text-transparent">SHOPGENIE</div>
            <p className="mt-3 max-w-xs text-sm text-neutral-500">
              A modern Indian fashion house — timeless ethnic wear and everyday essentials, styled by AI.
            </p>
          </div>
          <div>
            <div className="text-xs uppercase tracking-widest text-neutral-400">Shop</div>
            <ul className="mt-4 space-y-2 text-sm text-neutral-600">
              <li><a href="#shop" className="hover:text-violet-700">New in</a></li>
              <li><a href="#shop" className="hover:text-violet-700">Ethnic wear</a></li>
              <li><a href="#shop" className="hover:text-violet-700">All pieces</a></li>
            </ul>
          </div>
          <div>
            <div className="text-xs uppercase tracking-widest text-neutral-400">Discover</div>
            <ul className="mt-4 space-y-2 text-sm text-neutral-600">
              <li><a href="#about" className="hover:text-violet-700">About</a></li>
              <li><span className="text-neutral-400">AI stylist</span></li>
              <li><span className="text-neutral-400">Visual search</span></li>
            </ul>
          </div>
          <div>
            <div className="text-xs uppercase tracking-widest text-neutral-400">Help</div>
            <ul className="mt-4 space-y-2 text-sm text-neutral-600">
              <li><Link href="/track" className="hover:text-violet-700">Track order</Link></li>
              <li><span className="text-neutral-400">Returns</span></li>
              <li><span className="text-neutral-400">Contact</span></li>
            </ul>
          </div>
        </div>
        <div className="bg-gradient-to-r from-violet-600 via-fuchsia-600 to-rose-500 py-6 text-center text-xs uppercase tracking-widest text-white/90">
          © 2026 ShopGenie · Crafted in India
        </div>
      </footer>

      <ChatWidget />
      <VisualSearch />
    </main>
  );
}
