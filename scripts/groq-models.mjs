// scripts/groq-models.mjs — lists the models your Groq key can actually use
import fs from "node:fs";
import path from "node:path";

// read GROQ_API_KEY from .env.local
const env = fs.readFileSync(path.join(process.cwd(), ".env.local"), "utf8");
const key = env.match(/GROQ_API_KEY=(.+)/)?.[1]?.trim();
if (!key) { console.error("No GROQ_API_KEY found in .env.local"); process.exit(1); }

const res = await fetch("https://api.groq.com/openai/v1/models", {
  headers: { Authorization: `Bearer ${key}` },
});
const data = await res.json();
if (!data.data) { console.log("Response:", JSON.stringify(data, null, 2)); process.exit(0); }
console.log("✅ Models your Groq key can use:");
for (const m of data.data) console.log("  -", m.id);