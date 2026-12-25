// Shared Multi-Key Gemini API Pool with Round-Robin Load Balancing & Automatic 429/Quota Failover (V48)
// Supports GEMINI_API_KEY, GEMINI_API_KEY_2 .. GEMINI_API_KEY_10, GEMINI_API_KEY_BACKUP, and comma-separated GEMINI_API_KEYS
// Zero new npm dependencies, 100% ES5-safe TypeScript!

import { GoogleGenerativeAI } from "@google/generative-ai";

let rrIndex = 0;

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

function isRetryableKeyError(err: unknown): boolean {
  const msg = (err instanceof Error ? err.message : String(err || "")).toLowerCase();
  return (
    msg.indexOf("429") !== -1 ||
    msg.indexOf("quota") !== -1 ||
    msg.indexOf("resource_exhausted") !== -1 ||
    msg.indexOf("rate") !== -1 ||
    msg.indexOf("503") !== -1 ||
    msg.indexOf("overloaded") !== -1 ||
    msg.indexOf("api key not valid") !== -1
  );
}

// Drop-in replacement for `new GoogleGenerativeAI(apiKey)` with automatic round-robin & instant failover across all keys!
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
        const startIdx = rrIndex % keys.length;
        rrIndex = (rrIndex + 1) % keys.length;

        let lastErr: unknown = null;
        for (let attempt = 0; attempt < keys.length; attempt++) {
          const key = keys[(startIdx + attempt) % keys.length];
          try {
            const client = new GoogleGenerativeAI(key);
            const model = client.getGenerativeModel(modelParams, requestOptions);
            return await model.generateContent(request);
          } catch (err: unknown) {
            lastErr = err;
            if (attempt < keys.length - 1 && isRetryableKeyError(err)) {
              continue; // Instantly fail over to next API key!
            }
            throw err;
          }
        }
        throw lastErr instanceof Error ? lastErr : new Error("All Gemini API keys failed");
      },
    }),
  };
}
