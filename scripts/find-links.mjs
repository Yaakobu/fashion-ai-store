// scripts/find-links.mjs  — just reports what's on your Desktop, changes nothing
import fs from "node:fs";
import path from "node:path";

const DESKTOP = "C:/Users/YaakobuStephinD/Desktop";
const SKIP = new Set(["node_modules", ".next", ".git", "fashion-ai-store"]);

const csvs = [];
const jsonDirs = [];

function walk(dir, depth) {
  if (depth < 0) return;
  let entries = [];
  try { entries = fs.readdirSync(dir, { withFileTypes: true }); } catch { return; }
  let jsonCount = 0;
  for (const e of entries) {
    const full = path.join(dir, e.name);
    if (e.isFile()) {
      if (e.name.toLowerCase().endsWith(".csv")) {
        let size = 0; try { size = fs.statSync(full).size; } catch {}
        csvs.push(`${full}  (${(size / 1024 / 1024).toFixed(1)} MB)`);
      }
      if (e.name.toLowerCase().endsWith(".json")) jsonCount++;
    } else if (e.isDirectory() && !SKIP.has(e.name)) {
      walk(full, depth - 1);
    }
  }
  if (jsonCount > 5) jsonDirs.push(`${dir}  (${jsonCount} json files)`);
}

walk(DESKTOP, 4);

console.log("\n=== CSV files found ===");
console.log(csvs.length ? csvs.join("\n") : "(none)");
console.log("\n=== Folders with many JSON files ===");
console.log(jsonDirs.length ? jsonDirs.join("\n") : "(none)");