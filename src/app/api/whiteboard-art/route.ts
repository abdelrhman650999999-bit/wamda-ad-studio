// Whiteboard Signature Clean 10.0 — Multi-Style AI Illustration Generator (/api/whiteboard-art)
// Tier 1: Gemini Image Chain (Crisp editorial line-art, vintage sketch, or vibrant storybook illustration)
// Tier 2: Openverse free stock fallback (auto-converted to clean sketch on client)

import { NextRequest, NextResponse } from "next/server";
import {
  WAMDA_AI_MODELS,
  getGeminiApiKeys,
  isKeyCoolingDown,
  markKeyCooldown,
} from "../../../lib/geminiKeyPool";

async function fetchStockAsDataUrl(url: string): Promise<string | null> {
  try {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 6000);
    const res = await fetch(url, {
      signal: ctrl.signal,
      headers: { "User-Agent": "WamdaStudio/1.0 (https://wamda-ad-studio.vercel.app)" },
    });
    clearTimeout(timer);
    if (!res.ok) return null;
    const ct = res.headers.get("content-type") || "image/jpeg";
    if (!ct.startsWith("image/")) return null;
    const arr = await res.arrayBuffer();
    if (arr.byteLength < 1500 || arr.byteLength > 2_800_000) return null;
    return `data:${ct.split(";")[0]};base64,${Buffer.from(arr).toString("base64")}`;
  } catch {
    return null;
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const prompt = String(body?.prompt || "").trim().slice(0, 160);
    const artStyle = String(body?.artStyle || "whiteboard");
    if (!prompt) {
      return NextResponse.json({ error: "Missing illustration prompt" }, { status: 400 });
    }

    const keys = getGeminiApiKeys();

    const styleDirective =
      artStyle === "storybook"
        ? "Style: Expressive, warm editorial storybook watercolor & ink illustration with rich colors and clean edges on a pure solid #FFFFFF white background."
        : artStyle === "kraft"
        ? "Style: Classic vintage sepia & black ink pen engraving illustration on a pure solid #FFFFFF white background, fine artistic cross-hatching."
        : "Style: Studio-grade VideoScribe whiteboard marker black-ink illustration on a pure solid #FFFFFF white background, bold expressive outlines, minimal shading.";

    const artPrompt = [
      `Create a single crisp, highly expressive visual illustration representing: ${prompt}.`,
      styleDirective,
      "CRITICAL RULES: Pure solid #FFFFFF white background, centered subject with clean white margin, ZERO text, ZERO words, ZERO Arabic or English letters, ZERO numbers, ZERO watermark, ZERO border frame.",
    ].join(" ");

    // Tier 1: Gemini Image Models
    if (keys.length > 0) {
      for (const model of WAMDA_AI_MODELS.IMAGE_CHAIN) {
        for (const key of keys) {
          if (isKeyCoolingDown(key) && keys.length > 1) continue;
          try {
            const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${key}`;
            const ctrl = new AbortController();
            const timer = setTimeout(() => ctrl.abort(), 24_000);
            const res = await fetch(url, {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              signal: ctrl.signal,
              body: JSON.stringify({
                contents: [{ role: "user", parts: [{ text: artPrompt }] }],
                generationConfig: {
                  responseModalities: ["IMAGE"],
                },
              }),
            });
            clearTimeout(timer);

            if (res.status === 429) {
              markKeyCooldown(key);
              continue;
            }
            if (!res.ok) continue;

            const json = await res.json();
            const parts = json?.candidates?.[0]?.content?.parts || [];
            for (const part of parts) {
              const inline = part?.inlineData || part?.inline_data;
              if (inline?.data) {
                const mime = inline.mimeType || inline.mime_type || "image/png";
                return NextResponse.json({
                  ok: true,
                  source: "gemini-image",
                  modelUsed: model,
                  needsSketchFilter: false,
                  dataUrl: `data:${mime};base64,${inline.data}`,
                });
              }
            }
          } catch {
            continue;
          }
        }
      }
    }

    // Tier 2: Openverse free Creative Commons fallback (auto-converted to sketch on client)
    try {
      const ovRes = await fetch(
        `https://api.openverse.org/v1/images/?q=${encodeURIComponent(prompt)}&page_size=5&mature=false`,
        { headers: { "User-Agent": "WamdaStudio/1.0" } }
      );
      if (ovRes.ok) {
        const ovData = await ovRes.json();
        const results = Array.isArray(ovData.results) ? ovData.results : [];
        for (const item of results.slice(0, 3)) {
          const cand = item?.thumbnail || item?.url;
          if (typeof cand === "string" && cand.startsWith("http")) {
            const dataUrl = await fetchStockAsDataUrl(cand);
            if (dataUrl) {
              return NextResponse.json({
                ok: true,
                source: "openverse-sketch",
                needsSketchFilter: artStyle !== "storybook",
                dataUrl,
              });
            }
          }
        }
      }
    } catch {
      // fall through
    }

    return NextResponse.json({ ok: false, error: "Could not generate illustration right now" }, { status: 200 });
  } catch {
    return NextResponse.json({ ok: false, error: "Illustration service error" }, { status: 500 });
  }
}
