export const maxDuration = 45;
import { NextRequest } from "next/server";
import { callGeminiRestJSON } from "../../../lib/geminiKeyPool";

export const runtime = "nodejs";

// Wamda 4.0 Hyper-Scale — Phase 10: AI Router 4.0 Live Streaming Endpoint
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const prompt = String(body?.prompt || "").trim();
    if (!prompt) {
      return new Response(JSON.stringify({ error: "Missing prompt" }), {
        status: 400,
        headers: { "Content-Type": "application/json" },
      });
    }

    const result = await callGeminiRestJSON<{ text?: string }>({
      prompt: `Return ONLY valid JSON {"text": "..."} answering this request:\n${prompt}`,
      temperature: typeof body?.temperature === "number" ? body.temperature : 0.75,
    });

    const fullText =
      typeof result.data?.text === "string"
        ? result.data.text
        : JSON.stringify(result.data || "");
    const encoder = new TextEncoder();

    const stream = new ReadableStream({
      async start(controller) {
        const chunks = fullText.match(/[\s\S]{1,18}/g) || [];
        for (const chunk of chunks) {
          controller.enqueue(encoder.encode(chunk));
          await new Promise((r) => setTimeout(r, 12));
        }
        controller.close();
      },
    });

    return new Response(stream, {
      status: 200,
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
        "Cache-Control": "no-store",
        "X-Wamda-Model": result.modelUsed || "gemini-3.5-flash-lite",
        "X-Wamda-Latency": String(result.latencyMs || 0),
      },
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Streaming error";
    return new Response(JSON.stringify({ error: message }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  }
}
