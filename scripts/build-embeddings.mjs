// scripts/build-embeddings.mjs
// Runs CLIP over every product image and saves embeddings to public/embeddings.json
import fs from "node:fs";
import path from "node:path";
import { pipeline, RawImage } from "@huggingface/transformers";

const IMAGES_DIR = path.join(process.cwd(), "public", "products");
const TS_FILE = path.join(process.cwd(), "src", "app", "lib", "products.ts");
const OUT = path.join(process.cwd(), "public", "embeddings.json");

// product ids from products.ts
const text = fs.readFileSync(TS_FILE, "utf8");
const ids = [...text.matchAll(/id:\s*(\d+)/g)].map((m) => m[1]);
console.log(`Embedding ${ids.length} product images...`);

console.log("Loading CLIP model (first time downloads ~100MB)...");
const extractor = await pipeline("image-feature-extraction", "Xenova/clip-vit-base-patch32");

const out = {};
let done = 0, skip = 0;
for (const id of ids) {
  const file = path.join(IMAGES_DIR, `${id}.jpg`);
  if (!fs.existsSync(file)) { skip++; continue; }
  try {
    const image = await RawImage.read(file);
    const feat = await extractor(image, { pooling: "mean", normalize: true });
    out[id] = Array.from(feat.data);
    done++;
    if (done % 25 === 0) console.log(`  ...${done} embedded`);
  } catch (e) {
    skip++;
  }
}

fs.writeFileSync(OUT, JSON.stringify(out));
console.log(`✅ Done. Embedded ${done}, skipped ${skip}. Saved to public/embeddings.json`);