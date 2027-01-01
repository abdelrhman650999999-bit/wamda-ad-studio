export const maxDuration = 45;
import { NextRequest, NextResponse } from "next/server";

async function fetchAsDataUrl(url: string): Promise<string | null> {
  try {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 6500);
    const res = await fetch(url, {
      signal: ctrl.signal,
      headers: { "User-Agent": "WamdaStudio/1.0 (https://wamda-ad-studio.vercel.app)" },
    });
    clearTimeout(timer);
    if (!res.ok) return null;
    const ct = res.headers.get("content-type") || "image/jpeg";
    if (!ct.startsWith("image/")) return null;
    const arr = await res.arrayBuffer();
    if (arr.byteLength < 2000 || arr.byteLength > 2800000) return null;
    const b64 = Buffer.from(arr).toString("base64");
    return `data:${ct.split(";")[0]};base64,${b64}`;
  } catch {
    return null;
  }
}

export async function POST(req: NextRequest) {
  try {
    const { query } = await req.json();
    const q = String(query || "").trim().slice(0, 80);
    if (!q) {
      return NextResponse.json({ error: "Missing image query" }, { status: 400 });
    }

    // Tier 1: Openverse free Creative Commons photo API (no API key needed, clean CORS-free proxy)
    try {
      const ovRes = await fetch(
        `https://api.openverse.org/v1/images/?q=${encodeURIComponent(q)}&page_size=6&mature=false`,
        {
          headers: { "User-Agent": "WamdaStudio/1.0" },
        }
      );
      if (ovRes.ok) {
        const ovData = await ovRes.json();
        const results = Array.isArray(ovData.results) ? ovData.results : [];
        for (let i = 0; i < Math.min(4, results.length); i++) {
          const candidate = results[i]?.thumbnail || results[i]?.url;
          if (typeof candidate === "string" && candidate.startsWith("http")) {
            const dataUrl = await fetchAsDataUrl(candidate);
            if (dataUrl) {
              return NextResponse.json({
                ok: true,
                dataUrl,
                source: "openverse",
              });
            }
          }
        }
      }
    } catch {
      // Fall through to Tier 2
    }

    // Tier 2: Wikimedia Commons free public-domain image search
    try {
      const wmUrl = `https://commons.wikimedia.org/w/api.php?action=query&generator=search&gsrnamespace=6&gsrsearch=${encodeURIComponent(
        q
      )}&gsrlimit=5&prop=imageinfo&iiprop=url&iiurlwidth=800&format=json`;
      const wmRes = await fetch(wmUrl, {
        headers: { "User-Agent": "WamdaStudio/1.0" },
      });
      if (wmRes.ok) {
        const wmData = await wmRes.json();
        const pages = wmData?.query?.pages || {};
        const keys = Object.keys(pages);
        for (let i = 0; i < keys.length; i++) {
          const info = pages[keys[i]]?.imageinfo?.[0];
          const thumb = info?.thumburl || info?.url;
          if (typeof thumb === "string" && thumb.startsWith("http")) {
            const dataUrl = await fetchAsDataUrl(thumb);
            if (dataUrl) {
              return NextResponse.json({
                ok: true,
                dataUrl,
                source: "wikimedia",
              });
            }
          }
        }
      }
    } catch {
      // Fall through cleanly
    }

    return NextResponse.json({ ok: false, error: "No matching stock photo found" }, { status: 200 });
  } catch (err: unknown) {
    return NextResponse.json(
      { ok: false, error: err instanceof Error ? err.message : "Image fetch error" },
      { status: 500 }
    );
  }
}
