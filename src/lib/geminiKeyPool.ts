// ============================================================================
// WAMDA 3.0 ENTERPRISE AI ROUTER (Phase 3 — Unified Gemini 3.5 / 3.8 Pool)
// - Round-Robin Multi-Key Load Balancing (GEMINI_API_KEY, _2.._10, _BACKUP, _KEYS)
// - Per-Key 429 Cooldown Map (45s smart cooldown so exhausted keys are skipped)
// - Verified 2026 Production Chain: gemini-3.5-flash-lite -> gemini-3.8-flash -> gemini-2.5-flash-lite
// - Shared REST JSON helper with timeout protection & clean Arabic/English errors
// ============================================================================

import { GoogleGenerativeAI } from "@google/generative-ai";

let rrIndex = 0;

export const WAMDA_AI_MODELS = {
  PRIMARY_FAST: "gemini-3.5-flash-lite",
  SECONDARY_PRO: "gemini-3.8-flash",
  LEGACY_SAFE: "gemini-2.5-flash-lite",
  TTS_CHAIN: ["gemini-3.8-flash-tts", "gemini-3.8-flash-lite-tts", "gemini-2.5-flash-preview-tts"],
  IMAGE_CHAIN: ["gemini-3.1-flash-image", "gemini-3.1-flash-lite-image", "gemini-2.5-flash-image"],
} as const;

export const VERIFIED_FAST_CHAIN: string[] = [
  WAMDA_AI_MODELS.PRIMARY_FAST,
  WAMDA_AI_MODELS.SECONDARY_PRO,
  WAMDA_AI_MODELS.LEGACY_SAFE,
];

// Per-key 429 cooldown map (key -> unlockTimestampMs)
const keyCooldownUntil = new Map<string, number>();
const COOLDOWN_MS_429 = 45_000;

export function markKeyCooldown(key: string, durationMs = COOLDOWN_MS_429) {
  keyCooldownUntil.set(key, Date.now() + durationMs);
}

export function isKeyCoolingDown(key: string): boolean {
  const until = keyCooldownUntil.get(key);
  if (!until) return false;
  if (Date.now() >= until) {
    keyCooldownUntil.delete(key);
    return false;
  }
  return true;
}

export function getKeyPoolDiagnostics() {
  const keys = getGeminiApiKeys();
  const now = Date.now();
  let coolingDown = 0;
  for (let i = 0; i < keys.length; i++) {
    const until = keyCooldownUntil.get(keys[i]);
    if (until && until > now) coolingDown++;
  }
  return {
    totalKeys: keys.length,
    readyKeys: Math.max(0, keys.length - coolingDown),
    coolingDownKeys: coolingDown,
    primaryModel: WAMDA_AI_MODELS.PRIMARY_FAST,
    verifiedChain: VERIFIED_FAST_CHAIN,
  };
}

export function resolveModelChain(requestedModel?: string): string[] {
  const m = (requestedModel || "").trim();
  if (!m) return VERIFIED_FAST_CHAIN;
  const lower = m.toLowerCase();

  // Preserve specialized TTS / Image / Imagen / Embedding models verbatim
  if (
    lower.indexOf("tts") !== -1 ||
    lower.indexOf("image") !== -1 ||
    lower.indexOf("imagen") !== -1 ||
    lower.indexOf("embed") !== -1
  ) {
    return [m];
  }

  // Upgrade deprecated/shut-down legacy text models automatically to 2026 chain
  if (
    lower === "gemini-2.5-flash" ||
    lower === "gemini-2.5-pro" ||
    lower === "gemini-2.0-flash" ||
    lower === "gemini-2.0-flash-exp" ||
    lower === "gemini-1.5-flash" ||
    lower === "gemini-1.5-flash-latest" ||
    lower === "gemini-1.5-pro" ||
    lower === "gemini-pro"
  ) {
    return VERIFIED_FAST_CHAIN;
  }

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
  for (let i = 0; i < keys.length; i++) {
    const idx = (rrIndex + i) % keys.length;
    if (!isKeyCoolingDown(keys[idx])) {
      rrIndex = (idx + 1) % keys.length;
      return keys[idx];
    }
  }
  const fallback = keys[rrIndex % keys.length];
  rrIndex = (rrIndex + 1) % keys.length;
  return fallback;
}

function isRateLimitError(msg: string): boolean {
  return (
    msg.indexOf("429") !== -1 ||
    msg.indexOf("quota") !== -1 ||
    msg.indexOf("resource_exhausted") !== -1 ||
    msg.indexOf("rate") !== -1
  );
}

function isRetryableError(err: unknown): boolean {
  const msg = (err instanceof Error ? err.message : String(err || "")).toLowerCase();
  return (
    isRateLimitError(msg) ||
    msg.indexOf("404") !== -1 ||
    msg.indexOf("not found") !== -1 ||
    msg.indexOf("503") !== -1 ||
    msg.indexOf("500") !== -1 ||
    msg.indexOf("overloaded") !== -1 ||
    msg.indexOf("unavailable") !== -1 ||
    msg.indexOf("timeout") !== -1 ||
    msg.indexOf("aborted") !== -1 ||
    msg.indexOf("api key not valid") !== -1
  );
}

export function formatFriendlyAiError(err: unknown, isEn = false): string {
  const raw = (err instanceof Error ? err.message : String(err || "")).toLowerCase();
  if (raw.indexOf("missing") !== -1 || raw.indexOf("api key") !== -1) {
    return isEn
      ? "AI key is not configured yet. Please check Vercel Environment Variables."
      : "مفتاح الذكاء الاصطناعي غير مفعّل على السيرفر — تأكد من إعداد GEMINI_API_KEY في Vercel.";
  }
  if (isRateLimitError(raw)) {
    return isEn
      ? "High demand right now — please retry in 15 seconds."
      : "في ضغط مؤقت على السيرفر حالياً — جرب تاني بعد 15 ثانية.";
  }
  if (raw.indexOf("timeout") !== -1 || raw.indexOf("abort") !== -1) {
    return isEn
      ? "The AI took too long to respond — please try again."
      : "استغرق التوليد وقتاً أطول من المعتاد — اضغط تاني وهيتولد فوراً.";
  }
  return isEn
    ? "Temporary AI connection issue — please try again."
    : "حصل عطل مؤقت في الاتصال بالذكاء الاصطناعي — جرب تاني دلوقتي.";
}

// Drop-in replacement for `new GoogleGenerativeAI(apiKey)` with smart 429 cooldown & instant model failover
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

        // Order keys: non-cooling keys first, cooling keys last as emergency backup
        const orderedKeys: string[] = [];
        const coolingKeys: string[] = [];
        for (let i = 0; i < keys.length; i++) {
          const k = keys[(startIdx + i) % keys.length];
          if (isKeyCoolingDown(k)) coolingKeys.push(k);
          else orderedKeys.push(k);
        }
        const finalKeys = orderedKeys.concat(coolingKeys);

        let lastErr: unknown = null;
        for (let mIdx = 0; mIdx < modelChain.length; mIdx++) {
          const activeModel = modelChain[mIdx];
          for (let kIdx = 0; kIdx < finalKeys.length; kIdx++) {
            const key = finalKeys[kIdx];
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
              const msg = (err instanceof Error ? err.message : String(err || "")).toLowerCase();
              if (isRateLimitError(msg)) {
                markKeyCooldown(key);
              }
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

// Unified REST helper for routes calling Gemini REST API directly (with timeout + JSON fence cleanup)
export async function callGeminiRestJSON<T = unknown>(options: {
  prompt: string;
  systemInstruction?: string;
  models?: string[];
  temperature?: number;
  timeoutMs?: number;
}): Promise<{ data: T; modelUsed: string; latencyMs: number }> {
  const keys = getGeminiApiKeys();
  if (keys.length === 0) {
    throw new Error("GEMINI_API_KEY missing in Vercel Environment Variables");
  }
  const models = options.models && options.models.length > 0 ? options.models : VERIFIED_FAST_CHAIN;
  const timeoutMs = options.timeoutMs ?? 25_000;
  const startedAt = Date.now();
  let lastErr: unknown = null;

  for (let mIdx = 0; mIdx < models.length; mIdx++) {
    const model = models[mIdx];
    for (let kIdx = 0; kIdx < keys.length; kIdx++) {
      const key = keys[(rrIndex + kIdx) % keys.length];
      if (isKeyCoolingDown(key) && keys.length > 1) continue;
      try {
        const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${key}`;
        const body: Record<string, unknown> = {
          contents: [{ role: "user", parts: [{ text: options.prompt }] }],
          generationConfig: {
            temperature: options.temperature ?? 0.7,
            responseMimeType: "application/json",
          },
        };
        if (options.systemInstruction) {
          body.systemInstruction = { parts: [{ text: options.systemInstruction }] };
        }
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), timeoutMs);
        const res = await fetch(url, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
          signal: controller.signal,
        });
        clearTimeout(timer);

        if (res.status === 429) {
          markKeyCooldown(key);
          lastErr = new Error(`Status 429 on ${model}`);
          continue;
        }
        if (!res.ok) {
          lastErr = new Error(`Status ${res.status} on ${model}`);
          if (res.status === 404 || res.status >= 500) continue;
          continue;
        }
        const json = await res.json();
        const rawText: string =
          json?.candidates?.[0]?.content?.parts?.[0]?.text || "";
        const cleaned = rawText
          .replace(/^```json\s*/i, "")
          .replace(/^```\s*/i, "")
          .replace(/\s*```$/i, "")
          .trim();
        const parsed = JSON.parse(cleaned) as T;
        rrIndex = (rrIndex + 1) % keys.length;
        return { data: parsed, modelUsed: model, latencyMs: Date.now() - startedAt };
      } catch (err) {
        lastErr = err;
        continue;
      }
    }
  }
  throw lastErr instanceof Error ? lastErr : new Error("All Gemini REST models failed");
}
