// src/app/lib/visualSearch.ts
"use client";
import { pipeline, RawImage } from "@huggingface/transformers";
import { products } from "./products";

// The transformers types for image pipelines are loose, so we keep this as `any`.
let extractorPromise: Promise<any> | null = null;

// Load CLIP once, reuse after
function getExtractor(): Promise<any> {
  if (!extractorPromise) {
    extractorPromise = pipeline("image-feature-extraction", "Xenova/clip-vit-base-patch32");
  }
  return extractorPromise;
}

let embeddings: Record<string, number[]> | null = null;
async function getEmbeddings() {
  if (!embeddings) {
    const res = await fetch("/embeddings.json");
    embeddings = await res.json();
  }
  return embeddings!;
}

function cosine(a: number[], b: number[]) {
  let dot = 0;
  for (let i = 0; i < a.length; i++) dot += a[i] * b[i];
  return dot; // vectors are already normalized, so dot product = cosine similarity
}

export type SearchHit = { product: (typeof products)[number]; score: number };

// Given an uploaded image URL, return the most visually similar products
export async function searchByImage(imageUrl: string, topK = 8): Promise<SearchHit[]> {
  const extractor = await getExtractor();
  const embeds = await getEmbeddings();

  const image = await RawImage.read(imageUrl);
  const feat = await extractor(image, { pooling: "mean", normalize: true });
  const queryVec = Array.from(feat.data as Float32Array);

  const scored = products
    .filter((p) => embeds[String(p.id)])
    .map((p) => ({ product: p, score: cosine(queryVec, embeds[String(p.id)]) }));

  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, topK);
}
