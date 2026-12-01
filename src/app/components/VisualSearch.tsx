// src/app/components/VisualSearch.tsx
"use client";
import { useState } from "react";
import { searchByImage, type SearchHit } from "../lib/visualSearch";

export default function VisualSearch() {
  const [open, setOpen] = useState(false);
  const [preview, setPreview] = useState<string | null>(null);
  const [hits, setHits] = useState<SearchHit[]>([]);
  const [status, setStatus] = useState("");

  async function onFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    setPreview(url);
    setHits([]);
    setStatus("Analyzing image… (first run loads the AI model, ~20s)");
    try {
      const results = await searchByImage(url);
      setHits(results);
      setStatus("");
    } catch (err: any) {
      setStatus("Something went wrong: " + (err?.message || err));
    }
  }

  return (
    <>
      {/* Secondary floating trigger — tucked above the chat pill */}
      <button
        onClick={() => setOpen(true)}
        aria-label="Search by photo"
        title="Search by photo"
        className="fixed bottom-[4.75rem] right-6 z-50 flex h-12 w-12 items-center justify-center rounded-full border border-violet-200 bg-white text-violet-600 shadow-lg transition hover:border-violet-400 hover:text-fuchsia-600"
      >
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
          <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" />
          <circle cx="12" cy="13" r="4" />
        </svg>
      </button>

      {open && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/40 p-4" onClick={() => setOpen(false)}>
          <div className="max-h-[85vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between">
              <h2 className="font-serif text-xl">Search by <span className="bg-gradient-to-r from-violet-600 via-fuchsia-600 to-rose-500 bg-clip-text text-transparent">photo</span></h2>
              <button onClick={() => setOpen(false)} aria-label="Close" className="text-neutral-400 hover:text-neutral-700">✕</button>
            </div>
            <p className="mt-1 text-sm text-neutral-500">Upload a fashion photo and AI will find visually similar pieces from the edit.</p>

            <label className="mt-4 flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-neutral-300 p-6 text-sm text-neutral-500 transition hover:border-violet-400 hover:bg-violet-50/40">
              <input type="file" accept="image/*" className="hidden" onChange={onFile} />
              {preview ? (
                <img src={preview} alt="upload" className="h-40 rounded-lg object-contain" />
              ) : (
                <span className="flex flex-col items-center gap-2">
                  <svg viewBox="0 0 24 24" className="h-7 w-7 text-violet-400" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M17 8l-5-5-5 5M12 3v12" />
                  </svg>
                  Click to choose an image
                </span>
              )}
            </label>

            {status && <div className="mt-4 text-sm text-violet-700">{status}</div>}

            {hits.length > 0 && (
              <>
                <div className="mt-6 text-sm font-medium text-neutral-700">Most similar items</div>
                <div className="mt-3 grid grid-cols-2 gap-4 sm:grid-cols-4">
                  {hits.map((h) => (
                    <a
                      key={h.product.id}
                      href={`/product/${h.product.id}`}
                      className="group block overflow-hidden rounded-xl border border-neutral-200 transition hover:border-violet-400 hover:shadow-sm"
                    >
                      <div className="relative aspect-[3/4] w-full overflow-hidden bg-neutral-100">
                        <img src={h.product.image} alt={h.product.name} className="h-full w-full object-cover transition duration-500 group-hover:scale-105" />
                        <span className="absolute left-1.5 top-1.5 rounded-full bg-gradient-to-r from-violet-600 to-fuchsia-600 px-2 py-0.5 text-[10px] font-medium text-white">
                          {(h.score * 100).toFixed(0)}% match
                        </span>
                      </div>
                      <div className="p-2">
                        <div className="truncate text-[10px] uppercase tracking-wide text-neutral-400">{h.product.brand}</div>
                        <div className="line-clamp-1 text-xs font-medium">{h.product.name}</div>
                        <div className="text-xs text-violet-700">₹{h.product.price.toLocaleString("en-IN")}</div>
                      </div>
                    </a>
                  ))}
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </>
  );
}
