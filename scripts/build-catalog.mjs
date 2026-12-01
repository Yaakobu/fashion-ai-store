// scripts/build-catalog.mjs  (v3 — real Indian categories + whole-dataset sampling)
import fs from "node:fs";
import path from "node:path";
import readline from "node:readline";

const DESKTOP = "C:/Users/YaakobuStephinD/Desktop";
const IMAGES_DIR = path.join(DESKTOP, "images");
const STYLES_CSV = path.join(DESKTOP, "styles.csv");

const PROJECT_ROOT = process.cwd();
const OUT_IMAGES = path.join(PROJECT_ROOT, "public", "products");
const OUT_TS = path.join(PROJECT_ROOT, "src", "app", "lib", "products.ts");

const TARGET_TOTAL = 1000;     // how many products to end up with
const PER_CATEGORY_CAP = 100;  // stop any one category from dominating

// Map the dataset's detailed articleType -> clean shopper-friendly category.
// Indian ethnic wear now gets its OWN categories instead of one generic bucket.
function mapCategory(articleType) {
  const t = (articleType || "").toLowerCase();
  // --- Indian / ethnic wear ---
  if (/kurti/.test(t)) return "Kurtis";
  if (/kurta/.test(t)) return "Kurtas"; // includes "Kurta Sets"
  if (/saree|sari\b/.test(t)) return "Sarees";
  if (/lehenga|sherwani|churidar|salwar|patiala|palazzo|dupatta|anarkali|nehru|ethnic/.test(t)) return "Ethnic Wear";
  // --- western / everyday ---
  if (/t-?shirt/.test(t)) return "T-Shirts";
  if (/shirt/.test(t)) return "Shirts";
  if (/jean/.test(t)) return "Jeans";
  if (/trouser|chino|track pant|pant/.test(t)) return "Trousers";
  if (/short/.test(t)) return "Shorts";
  if (/skirt/.test(t)) return "Skirts";
  if (/dress|gown/.test(t)) return "Dresses";
  if (/top|tunic|blouse/.test(t)) return "Tops";
  if (/sweater|sweatshirt|jacket|blazer|hoodie|waistcoat/.test(t)) return "Jackets & Knits";
  if (/casual shoe|sports shoe|sneaker|formal shoe|shoe/.test(t)) return "Shoes";
  if (/sandal|flip flop|slipper/.test(t)) return "Sandals";
  if (/heel/.test(t)) return "Heels";
  if (/watch/.test(t)) return "Watches";
  if (/bag|backpack|clutch|wallet|handbag/.test(t)) return "Bags";
  if (/sunglass/.test(t)) return "Sunglasses";
  if (/belt/.test(t)) return "Belts";
  if (/sock/.test(t)) return "Socks";
  if (/cap|hat|scarf|glove|muffler|stole|jewellery|earring|bangle|bracelet|ring|necklace|pendant/.test(t))
    return "Accessories";
  return "Accessories";
}

// Categories we want to guarantee show up first / strongly (the Indian edit)
const ETHNIC_FIRST = ["Kurtas", "Kurtis", "Sarees", "Ethnic Wear"];

function sectionFor(gender) {
  const g = (gender || "").toLowerCase();
  if (g === "men" || g === "boys") return "Men";
  if (g === "women" || g === "girls") return "Women";
  return "Unisex";
}

function priceFor(category) {
  const base =
    {
      Sarees: 2800, "Ethnic Wear": 2600, Kurtas: 1600, Kurtis: 1200,
      Shoes: 2400, Heels: 2200, Sandals: 1200, Watches: 3200, Bags: 1800,
      Dresses: 2000, Jeans: 1800, Shirts: 1300, Tops: 1000, "T-Shirts": 900,
    }[category] || 1100;
  return base + Math.round((Math.random() * 1000) / 50) * 50;
}

function esc(s) {
  return String(s || "").replace(/\\/g, "\\\\").replace(/"/g, '\\"');
}

async function main() {
  if (!fs.existsSync(STYLES_CSV)) { console.error("❌ styles.csv not found at", STYLES_CSV); process.exit(1); }
  if (!fs.existsSync(IMAGES_DIR)) { console.error("❌ images folder not found at", IMAGES_DIR); process.exit(1); }
  fs.mkdirSync(OUT_IMAGES, { recursive: true });
  fs.mkdirSync(path.dirname(OUT_TS), { recursive: true });

  // ---- Pass 1: read the WHOLE dataset, bucket every usable row by category ----
  const rl = readline.createInterface({ input: fs.createReadStream(STYLES_CSV) });
  let header = null;
  const buckets = {}; // category -> array of product rows
  let scanned = 0;

  for await (const line of rl) {
    if (!header) { header = line; continue; }
    const cols = line.split(",");
    if (cols.length < 10) continue;
    const [id, gender, masterCategory, subCategory, articleType, baseColour, season, year, usage, ...rest] = cols;
    const name = rest.join(",").trim();
    if (!id || !name) continue;
    if (!fs.existsSync(path.join(IMAGES_DIR, `${id}.jpg`))) continue; // only items we have a photo for
    scanned++;

    const category = mapCategory(articleType);
    (buckets[category] ||= []).push({
      id: Number(id),
      name,
      brand: name.split(" ")[0] || "Studio",
      category,
      section: sectionFor(gender),
      gender: gender || "Unisex",
      color: baseColour || "Multi",
      usage: usage || "Casual",
    });
  }
  console.log(`Scanned ${scanned} usable rows across ${Object.keys(buckets).length} categories.`);

  // ---- Pass 2: round-robin pick (ethnic first) so every category is represented ----
  const order = [...ETHNIC_FIRST, ...Object.keys(buckets).filter((c) => !ETHNIC_FIRST.includes(c))];
  const chosen = [];
  const counts = {};
  let addedSomething = true;
  while (chosen.length < TARGET_TOTAL && addedSomething) {
    addedSomething = false;
    for (const cat of order) {
      const b = buckets[cat];
      if (!b || b.length === 0) continue;
      if ((counts[cat] || 0) >= PER_CATEGORY_CAP) continue;
      chosen.push(b.shift());
      counts[cat] = (counts[cat] || 0) + 1;
      addedSomething = true;
      if (chosen.length >= TARGET_TOTAL) break;
    }
  }

  // ---- Copy images + write products.ts ----
  for (const p of chosen) {
    fs.copyFileSync(path.join(IMAGES_DIR, `${p.id}.jpg`), path.join(OUT_IMAGES, `${p.id}.jpg`));
    p.price = priceFor(p.category);
    p.image = `/products/${p.id}.jpg`;
  }

  const ts =
    `// AUTO-GENERATED by scripts/build-catalog.mjs — do not edit by hand\n` +
    `export type Product = {\n` +
    `  id: number; name: string; brand: string; category: string; section: string;\n` +
    `  gender: string; color: string; usage: string; price: number; image: string;\n` +
    `};\n\n` +
    `export const products: Product[] = [\n` +
    chosen.map((p) =>
      `  { id: ${p.id}, name: "${esc(p.name)}", brand: "${esc(p.brand)}", category: "${p.category}", section: "${p.section}", gender: "${esc(p.gender)}", color: "${esc(p.color)}", usage: "${esc(p.usage)}", price: ${p.price}, image: "${p.image}" },`
    ).join("\n") +
    `\n];\n`;

  fs.writeFileSync(OUT_TS, ts);
  console.log(`✅ ${chosen.length} products written.`);
  console.log("Categories:", counts);
}
main();
