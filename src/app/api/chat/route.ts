// src/app/api/chat/route.ts
import { searchProducts } from "@/app/lib/search";

type Msg = { role: "user" | "assistant"; content: string };

function buildPrompt(
  userMessage: string,
  history: Msg[],
  matches: ReturnType<typeof searchProducts>
) {
  const list = matches
    .map((p) => `- ${p.name} | ${p.brand} | ${p.category} | ${p.color} | ₹${p.price} (id ${p.id})`)
    .join("\n");

  // last few turns for context (so follow-ups like "anything cheaper?" work)
  const convo = history
    .slice(-6)
    .map((m) => `${m.role === "user" ? "Shopper" : "ShopGenie"}: ${m.content}`)
    .join("\n");

  return `You are ShopGenie, a warm, friendly fashion shopping assistant for an Indian store (prices in ₹).

Recommend ONLY from the products listed below. Never invent products, brands, or prices.
Pick the best 2-4 for the shopper and say in one short, friendly line why each fits.

Style rules — follow these exactly:
- Keep the whole reply under ~60 words. Be warm and conversational, like a helpful stylist.
- Refer to items by name. Do NOT paste prices or image links — the shopper already sees product cards below your message.
- Do NOT use markdown tables, headings, bold, or long paragraphs. Short lines or simple "•" bullets only.
- Only call an item traditional / ethnic / festive if its category is Kurtas, Kurtis, Sarees or Ethnic Wear. Never describe a shirt, t-shirt, shorts, jeans or jacket as traditional.
- If the shopper asked for something specific (e.g. boys' traditional wear) and the list below has no real match, say so honestly in one line instead of forcing unrelated items.
- If nothing fits well, say so kindly in one line and suggest adding a budget or occasion.

Recent conversation:
${convo || "(this is the first message)"}

Matching products from our catalog:
${list || "(no close matches found)"}

Write ShopGenie's next reply now.`;
}

// fetch that gives up after `ms` instead of hanging forever
async function fetchTimeout(url: string, opts: any, ms = 25000) {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), ms);
  try {
    return await fetch(url, { ...opts, signal: ctrl.signal });
  } finally {
    clearTimeout(t);
  }
}

async function callGemini(prompt: string): Promise<string> {
  const key = process.env.GEMINI_API_KEY;
  if (!key) throw new Error("GEMINI_API_KEY missing");
  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-flash-latest:generateContent?key=${key}`;
  const res = await fetchTimeout(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] }),
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const data = await res.json();
  const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!text) throw new Error("empty");
  return text;
}

async function callGroq(prompt: string): Promise<string> {
  const key = process.env.GROQ_API_KEY;
  if (!key) throw new Error("GROQ_API_KEY missing");
  const res = await fetchTimeout("https://api.groq.com/openai/v1/chat/completions", {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${key}` },
    body: JSON.stringify({
      model: "openai/gpt-oss-120b",
      messages: [{ role: "user", content: prompt }],
      temperature: 0.6,
    }),
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const data = await res.json();
  const text = data?.choices?.[0]?.message?.content;
  if (!text) throw new Error("empty");
  return text;
}

function localReply(matches: ReturnType<typeof searchProducts>): string {
  if (matches.length === 0)
    return "I couldn't find a close match. Try adding a budget or occasion — e.g. 'blue shirt under ₹1500'.";
  const picks = matches.slice(0, 3).map((p) => `• ${p.name} by ${p.brand}`).join("\n");
  return `Here are a few picks I think you'll like:\n${picks}\n\nWant me to narrow it down by colour or budget?`;
}

export async function POST(req: Request) {
  const { messages } = (await req.json()) as { messages: Msg[] };
  const userMessage = messages[messages.length - 1]?.content || "";
  const matches = searchProducts(userMessage);
  const prompt = buildPrompt(userMessage, messages, matches);

  try {
    const reply = await callGroq(prompt); // fast — try first
    return Response.json({ reply, products: matches, provider: "groq" });
  } catch (e1: any) {
    console.log("Groq failed:", e1?.message || e1);
    try {
      const reply = await callGemini(prompt); // backup
      return Response.json({ reply, products: matches, provider: "gemini" });
    } catch (e2: any) {
      console.log("Gemini failed:", e2?.message || e2);
      return Response.json({ reply: localReply(matches), products: matches, provider: "local" });
    }
  }
}
