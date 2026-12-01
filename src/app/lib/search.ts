// src/app/lib/search.ts
import { products, type Product } from "./products";

const ETHNIC_CATS = ["Kurtas", "Kurtis", "Sarees", "Ethnic Wear"];

// words in the query -> categories they point at
const CATEGORY_HINTS: Record<string, string[]> = {
  Kurtas: ["kurta"],
  Kurtis: ["kurti"],
  Sarees: ["saree", "sari"],
  "Ethnic Wear": ["sherwani", "lehenga", "salwar", "churidar", "anarkali", "dupatta", "ethnic"],
  Shirts: ["shirt"],
  "T-Shirts": ["t-shirt", "tshirt", "tee"],
  Jeans: ["jean", "denim"],
  Trousers: ["trouser", "pant", "chino"],
  Shorts: ["short"],
  Dresses: ["dress", "gown"],
  Tops: ["tops", "tunic"], // "top" alone is often an adjective ("top pants"), so require plural/tunic
  "Jackets & Knits": ["jacket", "blazer", "hoodie", "sweater", "sweatshirt"],
  Shoes: ["shoe", "sneaker"],
  Sandals: ["sandal", "slipper", "flip flop"],
  Heels: ["heel"],
  Watches: ["watch"],
  Bags: ["bag", "backpack", "handbag", "clutch", "wallet", "purse"],
  Sunglasses: ["sunglass", "shades"],
  Belts: ["belt"],
};

// gender detection — note "women" contains "men", so patterns are anchored carefully
const GENDER_PATTERNS: { gender: string; re: RegExp }[] = [
  { gender: "Boys", re: /\b(boys?|son)\b/ },
  { gender: "Girls", re: /\b(girls?|daughter)\b/ },
  { gender: "Women", re: /\b(wom[ae]n'?s?|female|ladies|lady|mom|mother|wife|sister|her)\b/ },
  { gender: "Men", re: /\b(men'?s?|male|gents?|dad|father|husband|brother|him)\b/ },
];

function extractMaxPrice(text: string): number | null {
  const m = text.replace(/[,₹]/g, "").match(/(?:under|below|less than|upto|up to|max|<)\s*(\d{3,6})/i);
  if (m) return Number(m[1]);
  const any = text.replace(/[,₹]/g, "").match(/(\d{3,6})/);
  return any ? Number(any[1]) : null;
}

export function searchProducts(query: string, limit = 6): Product[] {
  const q = query.toLowerCase();
  const maxPrice = extractMaxPrice(q);

  let genderWanted: string | null = null;
  for (const { gender, re } of GENDER_PATTERNS) {
    if (re.test(q)) { genderWanted = gender; break; }
  }

  const wantedCats = new Set<string>();
  for (const [cat, words] of Object.entries(CATEGORY_HINTS))
    if (words.some((w) => q.includes(w))) wantedCats.add(cat);
  if (/\b(traditional|ethnic|festive|festival|wedding|diwali|pooja|puja|navratri|sangeet|mehndi|haldi)\b/.test(q))
    ETHNIC_CATS.forEach((c) => wantedCats.add(c));

  const scored = products.map((p) => {
    let score = 0;
    const hay = `${p.name} ${p.brand} ${p.category} ${p.color} ${p.gender} ${p.usage}`.toLowerCase();
    for (const word of q.split(/\s+/).filter((w) => w.length > 2))
      if (hay.includes(word)) score += 2;

    if (wantedCats.size) {
      if (wantedCats.has(p.category)) score += 6;
      else score -= 2;
    }

    // gender / section — reward the right one, and PUSH OUT the wrong one
    if (genderWanted === "Men" || genderWanted === "Women") {
      if (p.section === genderWanted || p.section === "Unisex") score += 4;
      else score -= 8; // e.g. don't return women's items for a men's query
    } else if (genderWanted === "Boys" || genderWanted === "Girls") {
      if (p.gender === genderWanted) score += 5;
    }

    if (maxPrice) {
      if (p.price <= maxPrice) score += 4;
      else score -= 10;
    }
    return { p, score };
  });

  return scored
    .filter((s) => s.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((s) => s.p);
}
