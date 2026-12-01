// src/app/components/ChatWidget.tsx
"use client";
import { useEffect, useRef, useState } from "react";

type Product = { id: number; name: string; brand: string; price: number; image: string };
type Msg = { role: "user" | "assistant"; content: string; products?: Product[] };

const GRAD = "bg-gradient-to-r from-violet-600 to-fuchsia-600";
const SUGGESTIONS = ["Gift for dad under ₹2000", "Wedding guest look", "Office trousers for men", "A saree for a festival"];

export default function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [msgs, setMsgs] = useState<Msg[]>([
    {
      role: "assistant",
      content:
        "Hi! I'm ShopGenie 🛍️\nTell me what you're after — e.g. “a gift for my dad under ₹2000” or “something for a summer wedding”.",
    },
  ]);

  const endRef = useRef<HTMLDivElement>(null);
  useEffect(() => { endRef.current?.scrollIntoView({ behavior: "smooth" }); }, [msgs, loading]);

  async function sendText(text: string) {
    const t = text.trim();
    if (!t || loading) return;
    const next = [...msgs, { role: "user" as const, content: t }];
    setMsgs(next);
    setInput("");
    setLoading(true);
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: next }),
      });
      const data = await res.json();
      setMsgs((m) => [...m, { role: "assistant", content: data.reply, products: data.products }]);
    } catch {
      setMsgs((m) => [...m, { role: "assistant", content: "Something went wrong — please try again." }]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <button
        onClick={() => setOpen((o) => !o)}
        aria-label={open ? "Close assistant" : "Ask ShopGenie"}
        className={`${GRAD} fixed bottom-6 right-6 z-50 flex items-center gap-2 rounded-full px-5 py-3 text-sm font-medium text-white shadow-lg transition hover:brightness-110`}
      >
        {open ? (
          <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
            <path d="M18 6 6 18M6 6l12 12" />
          </svg>
        ) : (
          <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
          </svg>
        )}
        {open ? "Close" : "Ask ShopGenie"}
      </button>

      {open && (
        <div className="fixed bottom-[8.5rem] right-6 z-50 flex h-[32rem] max-h-[calc(100vh-10rem)] w-[22rem] max-w-[calc(100vw-3rem)] flex-col overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-2xl">
          <div className="flex items-center gap-2 bg-gradient-to-r from-violet-600 via-fuchsia-600 to-rose-500 px-4 py-3 text-white">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-green-300 opacity-75" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-green-400" />
            </span>
            <div>
              <div className="text-sm font-semibold leading-none">ShopGenie Assistant</div>
              <div className="mt-0.5 text-[11px] text-white/70">AI stylist · online</div>
            </div>
          </div>

          <div className="flex-1 space-y-3 overflow-y-auto p-3">
            {msgs.map((m, i) => (
              <div key={i}>
                <div
                  className={`max-w-[85%] whitespace-pre-wrap rounded-2xl px-3 py-2 text-sm leading-relaxed ${
                    m.role === "user" ? `${GRAD} ml-auto text-white` : "bg-neutral-100 text-neutral-800"
                  }`}
                >
                  {m.content}
                </div>

                {m.products && m.products.length > 0 && (
                  <div className="mt-2 grid grid-cols-3 gap-2">
                    {m.products.slice(0, 3).map((p) => (
                      <a key={p.id} href={`/product/${p.id}`} className="group block overflow-hidden rounded-lg border border-neutral-200 transition hover:border-violet-400 hover:shadow-sm">
                        <div className="aspect-[3/4] w-full overflow-hidden bg-neutral-100">
                          <img src={p.image} alt={p.name} className="h-full w-full object-cover transition duration-500 group-hover:scale-105" />
                        </div>
                        <div className="p-1.5">
                          <div className="truncate text-[10px] uppercase tracking-wide text-neutral-400">{p.brand}</div>
                          <div className="truncate text-[11px] font-medium leading-tight">{p.name}</div>
                          <div className="text-[11px] text-violet-700">₹{p.price.toLocaleString("en-IN")}</div>
                        </div>
                      </a>
                    ))}
                  </div>
                )}
              </div>
            ))}

            {/* Suggested prompts (shown before the first question) */}
            {msgs.length === 1 && !loading && (
              <div className="flex flex-wrap gap-2 pt-1">
                {SUGGESTIONS.map((s) => (
                  <button
                    key={s}
                    onClick={() => sendText(s)}
                    className="rounded-full border border-violet-200 bg-violet-50 px-3 py-1.5 text-xs text-violet-700 transition hover:bg-violet-100"
                  >
                    {s}
                  </button>
                ))}
              </div>
            )}

            {loading && (
              <div className="flex items-center gap-1.5 px-1 text-neutral-400">
                <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-fuchsia-400 [animation-delay:-0.2s]" />
                <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-violet-400 [animation-delay:-0.1s]" />
                <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-rose-400" />
                <span className="ml-1 text-xs">ShopGenie is thinking…</span>
              </div>
            )}
            <div ref={endRef} />
          </div>

          <div className="border-t border-neutral-200 p-3">
            <div className="flex gap-2">
              <input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && sendText(input)}
                placeholder="Ask for anything…"
                className="flex-1 rounded-full border border-neutral-300 bg-white px-3 py-2 text-sm text-neutral-900 outline-none placeholder:text-neutral-400 focus:border-violet-500"
              />
              <button
                onClick={() => sendText(input)}
                disabled={loading || !input.trim()}
                className={`${GRAD} rounded-full px-4 py-2 text-sm text-white transition hover:brightness-110 disabled:opacity-40`}
              >
                Send
              </button>
            </div>
            <div className="mt-2 text-center text-[10px] text-neutral-400">⚡ Powered by Groq AI</div>
          </div>
        </div>
      )}
    </>
  );
}
