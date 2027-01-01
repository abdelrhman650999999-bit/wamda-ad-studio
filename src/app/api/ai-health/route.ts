export const maxDuration = 45;
import { NextResponse } from "next/server";
import {
  getGeminiApiKeys,
  getKeyPoolDiagnostics,
  VERIFIED_FAST_CHAIN,
  WAMDA_AI_MODELS,
  markKeyCooldown,
} from "../../../lib/geminiKeyPool";

export const dynamic = "force-dynamic";

export async function GET() {
  const diag = getKeyPoolDiagnostics();
  const keys = getGeminiApiKeys();

  if (keys.length === 0) {
    return NextResponse.json(
      {
        status: "MISSING_KEYS",
        engine: "Wamda 3.0 Enterprise AI Router",
        timestamp: new Date().toISOString(),
        pool: diag,
        models: WAMDA_AI_MODELS,
        liveTest: {
          ok: false,
          error: "GEMINI_API_KEY is not set in Vercel Environment Variables",
        },
      },
      { status: 503, headers: { "Cache-Control": "no-store" } }
    );
  }

  const startedAt = Date.now();
  let lastError = "";

  for (let mIdx = 0; mIdx < VERIFIED_FAST_CHAIN.length; mIdx++) {
    const model = VERIFIED_FAST_CHAIN[mIdx];
    const key = keys[0];
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 10_000);
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${key}`;
      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ role: "user", parts: [{ text: "Reply with OK" }] }],
          generationConfig: { maxOutputTokens: 8, temperature: 0 },
        }),
        signal: controller.signal,
      });
      clearTimeout(timer);

      if (res.status === 429) {
        markKeyCooldown(key);
        lastError = `Status 429 on ${model}`;
        continue;
      }
      if (!res.ok) {
        lastError = `Status ${res.status} on ${model}`;
        continue;
      }

      const json = await res.json();
      const text = (json?.candidates?.[0]?.content?.parts?.[0]?.text || "").trim();
      return NextResponse.json(
        {
          status: "OK",
          engine: "Wamda 3.0 Enterprise AI Router",
          timestamp: new Date().toISOString(),
          pool: getKeyPoolDiagnostics(),
          models: WAMDA_AI_MODELS,
          liveTest: {
            ok: true,
            modelUsed: model,
            latencyMs: Date.now() - startedAt,
            reply: text || "OK",
          },
        },
        { status: 200, headers: { "Cache-Control": "no-store" } }
      );
    } catch (err: unknown) {
      lastError = err instanceof Error ? err.message : String(err || "Unknown error");
    }
  }

  return NextResponse.json(
    {
      status: "DEGRADED",
      engine: "Wamda 3.0 Enterprise AI Router",
      timestamp: new Date().toISOString(),
      pool: getKeyPoolDiagnostics(),
      models: WAMDA_AI_MODELS,
      liveTest: {
        ok: false,
        latencyMs: Date.now() - startedAt,
        error: lastError || "All models failed live ping",
      },
    },
    { status: 502, headers: { "Cache-Control": "no-store" } }
  );
}
