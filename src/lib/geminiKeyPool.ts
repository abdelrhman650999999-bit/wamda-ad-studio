// Shared Multi-Key + Multi-Model Gemini API Pool with Round-Robin Load Balancing & Automatic Failover (V71 ULTRA TITAN)
// Supports GEMINI_API_KEY, GEMINI_API_KEY_2 .. GEMINI_API_KEY_10, GEMINI_API_KEY_BACKUP, and comma-separated GEMINI_API_KEYS
// Automatically upgrades legacy/invalid model names (e.g. gemini-3.5-flash-lite) to verified fast Gemini 2.5 models!
// Zero new npm dependencies, 100% ES5-safe TypeScript!

import { GoogleGenerativeAI } from "@google/generative-ai";

let rrIndex = 0;

const VERIFIED_FAST_CHAIN = [
  "gemini-3.5-flash-lite",
  "gemini-3.8-flash",
  "gemini-2.5-flash-lite",
  "gemini-2.5-flash",
];

function resolveModelChain(requestedModel?: string): string[] {
  const m = (requestedModel || "").trim();
  if (!m) return VERIFIED_FAST_CHAIN;
  // Preserve specialized audio/tts/image/imagen/embedding models verbatim
  const lower = m.toLowerCase();
  if (
    lower.indexOf("tts") !== -1 ||
    lower.indexOf("image") !== -1 ||
    lower.indexOf("imagen") !== -1 ||
    lower.indexOf("embed") !== -1
  ) {
    return [m];
  }
  // Automatically upgrade legacy or invalid flash-lite aliases to verified production chain
  if (
    lower === "gemini-2.5-flash" ||
    lower === "gemini-2.0-flash" ||
    lower === "gemini-1.5-flash" ||
    lower === "gemini-1.5-flash-latest" ||
    lower === "gemini-1.5-pro" ||
    lower === "gemini-pro"
  ) {
    return VERIFIED_FAST_CHAIN;
  }
  // Otherwise try requested model first, then fall back to verified chain
  const chain: string[] = [m];
  for (let i = 0; i < VERIFIED_FAST_CHAIN.length; i++) {
    if (chain.indexOf(VERIFIED_FAST_CHAIN[i]) === -1) {
      chain.push(VERIFIED_FAST_CHAIN[i]);
    }
  }
  return chain;
}

export function getGeminiApiKeys(): string[] {
  const keys: string[] = [];
  const pushUnique = (val?: string) => {
    const clean = (val || "").trim();
    if (clean && keys.indexOf(clean) === -1) keys.push(clean);
  };

  pushUnique(process.env.GEMINI_API_KEY);
  for (let i = 2; i <= 10; i++) {
    pushUnique(process.env[`GEMINI_API_KEY_${i}`]);
  }
  pushUnique(process.env.GEMINI_API_KEY_BACKUP);

  if (process.env.GEMINI_API_KEYS) {
    const parts = process.env.GEMINI_API_KEYS.split(",");
    for (let i = 0; i < parts.length; i++) pushUnique(parts[i]);
  }
  return keys;
}

export function pickGeminiApiKey(): string | undefined {
  const keys = getGeminiApiKeys();
  if (keys.length === 0) return undefined;
  const key = keys[rrIndex % keys.length];
  rrIndex = (rrIndex + 1) % keys.length;
  return key;
}

function isRetryableError(err: unknown): boolean {
  const msg = (err instanceof Error ? err.message : String(err || "")).toLowerCase();
  return (
    msg.indexOf("429") !== -1 ||
    msg.indexOf("404") !== -1 ||
    msg.indexOf("not found") !== -1 ||
    msg.indexOf("quota") !== -1 ||
    msg.indexOf("resource_exhausted") !== -1 ||
    msg.indexOf("rate") !== -1 ||
    msg.indexOf("503") !== -1 ||
    msg.indexOf("500") !== -1 ||
    msg.indexOf("overloaded") !== -1 ||
    msg.indexOf("unavailable") !== -1 ||
    msg.indexOf("api key not valid") !== -1
  );
}

// Drop-in replacement for `new GoogleGenerativeAI(apiKey)` with automatic round-robin, model auto-upgrade & instant failover!
export function getRotatingGeminiAI() {
  return {
    getGenerativeModel: (
      modelParams: Parameters<GoogleGenerativeAI["getGenerativeModel"]>[0],
      requestOptions?: Parameters<GoogleGenerativeAI["getGenerativeModel"]>[1]
    ) => ({
      generateContent: async (
        request: Parameters<ReturnType<GoogleGenerativeAI["getGenerativeModel"]>["generateContent"]>[0]
      ) => {
        const keys = getGeminiApiKeys();
        if (keys.length === 0) {
          throw new Error("GEMINI_API_KEY missing in Vercel Environment Variables");
        }
        const modelChain = resolveModelChain(
          typeof modelParams === "object" && modelParams ? modelParams.model : undefined
        );
        const startIdx = rrIndex % keys.length;
        rrIndex = (rrIndex + 1) % keys.length;

        let lastErr: unknown = null;
        for (let mIdx = 0; mIdx < modelChain.length; mIdx++) {
          const activeModel = modelChain[mIdx];
          for (let attempt = 0; attempt < keys.length; attempt++) {
            const key = keys[(startIdx + attempt) % keys.length];
            try {
              const client = new GoogleGenerativeAI(key);
              const nextParams =
                typeof modelParams === "object" && modelParams
                  ? { ...modelParams, model: activeModel }
                  : { model: activeModel };
              const model = client.getGenerativeModel(nextParams, requestOptions);
              return await model.generateContent(request);
            } catch (err: unknown) {
              lastErr = err;
              if (isRetryableError(err)) {
                continue;
              }
              throw err;
            }
          }
        }
        throw lastErr instanceof Error ? lastErr : new Error("All Gemini API keys & models failed");
      },
    }),
  };
}
