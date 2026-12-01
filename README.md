# 🧞 ShopGenie — AI-Powered Fashion Store

An AI-powered fashion e-commerce store with a conversational stylist and visual (photo) search, built with Next.js. A curated edit of real Indian fashion — kurtas, sarees, and everyday essentials — priced in ₹.

**🔗 Live demo:** https://fashion-ai-store-adsj.vercel.app

---

## ✨ Features

- **AI Stylist (chat)** — ask in plain language ("a gift for my dad under ₹2000", "something for a summer wedding") and get 2–4 tailored picks from the real catalogue, with product cards.
- **Visual search** — upload a photo and find the most visually similar pieces, with a match %, using an on-device AI model (no server, no paid API).
- **Full store** — category / price / sort filters, product detail pages with ratings, sizes, reviews and "you may also like", cart with quantities and checkout, order tracking, and a wishlist.
- **Search** — header search with live suggestions as you type.
- **Premium, responsive UI** — gradient design system, scroll and hover animations, mobile filter drawer, 404 page, and per-product SEO titles.

---

## 🛠 Tech stack

| Area | Choice |
|------|--------|
| Framework | Next.js 16 (App Router, Turbopack) + TypeScript |
| Styling | Tailwind CSS |
| Chat AI | Groq API (`openai/gpt-oss-120b`) — primary |
| Chat AI fallback | Google Gemini (`gemini-flash-latest`) |
| Visual search | CLIP (`Xenova/clip-vit-base-patch32`) via `@huggingface/transformers`, running in-browser |
| State | React Context + `localStorage` (cart, wishlist, orders) |
| Hosting | Vercel |
| Data | 1,000 real products from the Kaggle "Fashion Product Images" dataset |

Everything runs on free tiers — no paid APIs or hosting.

---

## 🧠 How the AI works

### 1. Conversational stylist — RAG (Retrieval-Augmented Generation)

The chat does **not** let the model invent products. It grounds every reply in the real catalogue:

1. **Retrieve** — the user's message is run through a keyword + intent search (`lib/search.ts`) that understands gender ("men's", "boys"), categories ("kurta", "trousers"), occasions ("wedding", "festive" → ethnic wear), and budget ("under ₹2000"). It returns the top matching products.
2. **Augment** — those products are injected into the prompt as the *only* items the model may recommend, along with the recent conversation for context.
3. **Generate** — Groq generates a short, friendly reply picking the best 2–4, explaining why each fits. The matching products are rendered as cards below the message.

**Multi-provider failover + graceful degradation:** the request tries **Groq** first (fast); if it fails or times out, it falls back to **Gemini**; if both fail, a **local rule-based reply** is returned from the retrieved products. The chat never fully breaks.

### 2. Visual search — CLIP embeddings + cosine similarity

1. **Offline (build step):** every product image is run through the CLIP model once, producing a 512-dimension embedding vector per image. These are precomputed and saved to `public/embeddings.json` (`scripts/build-embeddings.mjs`).
2. **At runtime (in the browser):** when a user uploads a photo, the same CLIP model (loaded in-browser via WebAssembly) embeds it into the same vector space.
3. **Match:** the uploaded photo's vector is compared against every product vector using **cosine similarity** (a dot product, since vectors are normalized). The highest scores are the most visually similar items, shown with a match %.

Because the model runs in the browser, there's no inference server and no per-request cost.

---

## 🗺 Architecture overview

```
Browser (Next.js client)
│
├─ Store UI, filters, cart, wishlist ──► React Context + localStorage
│
├─ Chat widget ──► POST /api/chat ──► search catalogue (RAG)
│                                   └─► Groq → Gemini → local fallback
│
└─ Visual search ──► CLIP model (in-browser, WASM)
                     └─► cosine similarity vs public/embeddings.json
```

- **Static generation:** all product pages are pre-rendered at build time (`generateStaticParams`), so they load instantly and are SEO-friendly.
- **Only the chat endpoint runs on the server** (`/api/chat`); everything else is static or client-side.

---

## 📁 Key files

```
src/app/
  page.tsx                 # homepage: hero, store, about, footer
  layout.tsx               # fonts + Cart/Wishlist providers
  product/[id]/page.tsx    # product detail (ratings, sizes, reviews, SEO)
  cart/page.tsx            # cart + checkout
  track/page.tsx           # order tracking + history + cancel
  search/page.tsx          # search results
  wishlist/page.tsx        # saved items
  api/chat/route.ts        # chatbot backend: RAG + Groq→Gemini→local
  lib/
    products.ts            # auto-generated catalogue
    search.ts              # keyword/intent/budget search (chat RAG)
    cart.tsx               # cart context
    wishlist.tsx           # wishlist context
    orders.ts              # order history (localStorage)
    visualSearch.ts        # in-browser CLIP + cosine similarity
  components/              # Hero, StoreView, ProductCard, ChatWidget,
                           # VisualSearch, filters, wishlist, etc.
scripts/
  build-catalog.mjs        # picks products, writes products.ts, copies images
  fetch-hires.mjs          # upgrades images to hi-res
  build-embeddings.mjs     # CLIP embeddings → embeddings.json
```

---

## 🚀 Running locally

```bash
npm install
npm run dev        # http://localhost:3000
```

Create `.env.local` with your free API keys:

```
GROQ_API_KEY=your_groq_key
GEMINI_API_KEY=your_gemini_key
```

**Rebuilding the catalogue** (optional, needs the dataset on disk):

```bash
node scripts/build-catalog.mjs     # pick products + copy images
node scripts/fetch-hires.mjs       # upgrade to hi-res images
node scripts/build-embeddings.mjs  # recompute visual-search embeddings
```

---

## 💬 "How does the AI work?" — quick answers (for a demo / viva)

- **Is the chat a real AI or scripted?** Real — it calls Groq's LLM. But it's grounded with RAG so it can only recommend real products, never hallucinate prices or items.
- **What's RAG?** Retrieval-Augmented Generation: retrieve relevant products first, then feed them to the model so the answer is based on real data.
- **How does photo search work without a server?** CLIP turns both the product images (precomputed) and the uploaded photo (in the browser) into vectors; cosine similarity finds the closest matches.
- **What happens if an AI provider is down?** It fails over Groq → Gemini → a local rule-based reply, so the chat always responds.
- **Why is it fast/free?** Product pages are statically generated; visual search runs in the browser; all services are on free tiers.

---

Built by Yaakobu · 2026
