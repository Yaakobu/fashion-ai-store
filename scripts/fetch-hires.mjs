// scripts/fetch-hires.mjs  — pulls hi-res links from a free Hugging Face mirror
import fs from "node:fs";
import path from "node:path";

const TS_FILE = path.join(process.cwd(), "src", "app", "lib", "products.ts");
const OUT = path.join(process.cwd(), "public", "products");
fs.mkdirSync(OUT, { recursive: true });

// ids we need (read from products.ts)
const text = fs.readFileSync(TS_FILE, "utf8");
const need = new Set([...text.matchAll(/id:\s*(\d+)/g)].map((m) => m[1]));
console.log(`Need hi-res for ${need.size} products.`);

const DS = "ceyda/fashion-products-small";
const base = `https://datasets-server.huggingface.co/rows?dataset=${encodeURIComponent(DS)}&config=default&split=train`;

const found = {}; // id -> { link, src }
const PAGE = 100;
let offset = 0;
const MAX = 43000;

console.log("Looking up links (this can take a minute)...");
while (Object.keys(found).length < need.size && offset < MAX) {
  const url = `${base}&offset=${offset}&length=${PAGE}`;
  let rows;
  try {
    const res = await fetch(url);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    rows = (await res.json()).rows;
  } catch {
    try { rows = (await (await fetch(url)).json()).rows; } catch { rows = []; }
  }
  if (!rows || rows.length === 0) break;
  for (const r of rows) {
    const id = r.row.id;
    if (need.has(id) && !found[id]) found[id] = { link: r.row.link, src: r.row.image?.src };
  }
  offset += PAGE;
  if (offset % 2000 === 0)
    console.log(`  scanned ${offset} rows, matched ${Object.keys(found).length}/${need.size}`);
}
console.log(`Matched ${Object.keys(found).length}/${need.size}. Downloading images...`);

let ok = 0, fail = 0;
for (const id of need) {
  const e = found[id];
  if (!e) { fail++; continue; }
  let done = false;
  for (const u of [e.link, e.src].filter(Boolean)) {
    try {
      const res = await fetch(u);
      if (!res.ok) throw new Error();
      const buf = Buffer.from(await res.arrayBuffer());
      if (buf.length < 2000) throw new Error();
      fs.writeFileSync(path.join(OUT, `${id}.jpg`), buf);
      ok++; done = true; break;
    } catch {}
  }
  if (!done) fail++;
  if (ok && ok % 25 === 0) console.log(`  ...${ok} downloaded`);
}
console.log(`✅ Done. Crisp: ${ok}, failed: ${fail}, total: ${need.size}`);