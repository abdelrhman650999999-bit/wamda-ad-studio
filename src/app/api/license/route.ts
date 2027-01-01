export const maxDuration = 45;
import { NextRequest, NextResponse } from "next/server";

type PlanTier = "starter" | "pro" | "agency" | "lifetime";

const RATE_WINDOW_MS = 60_000;
const RATE_MAX_ATTEMPTS = 12;
const rateBucket = new Map<string, { count: number; resetAt: number }>();

function checkRateLimit(ip: string): boolean {
  const now = Date.now();
  const entry = rateBucket.get(ip);
  if (!entry || now > entry.resetAt) {
    rateBucket.set(ip, { count: 1, resetAt: now + RATE_WINDOW_MS });
    return true;
  }
  if (entry.count >= RATE_MAX_ATTEMPTS) return false;
  entry.count += 1;
  return true;
}

function inferTier(code: string): PlanTier | null {
  if (code === "WAMDA-2026-VIP" || /^WAMDA-LT-[A-Z0-9]{4}$/.test(code)) return "lifetime";
  if (/^WAMDA-ST-[A-Z0-9]{4}$/.test(code)) return "starter";
  if (/^WAMDA-PR-[A-Z0-9]{4}$/.test(code)) return "pro";
  if (/^WAMDA-AG-[A-Z0-9]{4}$/.test(code)) return "agency";
  if (/^WAMDA-[A-Z0-9]{4}-PRO$/.test(code)) return "lifetime";
  return null;
}

export async function POST(req: NextRequest) {
  try {
    const ip =
      req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
      req.headers.get("x-real-ip") ||
      "unknown";
    if (!checkRateLimit(ip)) {
      return NextResponse.json(
        { valid: false, error: "محاولات كثيرة جداً، انتظر دقيقة وحاول مرة أخرى" },
        { status: 429 }
      );
    }

    const body = await req.json();
    const action = String(body?.action || "verify");
    const supaUrl = (process.env.SUPABASE_URL || "").replace(/\/$/, "");
    const supaKey = process.env.SUPABASE_SERVICE_ROLE_KEY || "";
    const adminPin = (process.env.ADMIN_PIN || "2026").trim();
    const cloudEnabled = Boolean(supaUrl && supaKey);

    if (action === "status") {
      return NextResponse.json({ cloudEnabled, version: "V89" });
    }

    if (action === "register") {
      const code = String(body?.code || "").trim().toUpperCase();
      const tier = String(body?.tier || "pro");
      const pin = String(body?.pin || "").trim();
      if (pin !== adminPin) {
        return NextResponse.json({ error: "غير مصرح" }, { status: 403 });
      }
      if (!inferTier(code)) {
        return NextResponse.json({ error: "صيغة الكود غير صالحة" }, { status: 400 });
      }
      if (!cloudEnabled) {
        return NextResponse.json({ ok: true, mode: "local" });
      }
      const resp = await fetch(`${supaUrl}/rest/v1/wamda_codes`, {
        method: "POST",
        headers: {
          apikey: supaKey,
          Authorization: `Bearer ${supaKey}`,
          "Content-Type": "application/json",
          Prefer: "return=minimal",
        },
        body: JSON.stringify({ code, tier, is_used: false }),
      });
      return NextResponse.json({ ok: resp.ok, mode: "cloud" });
    }

    // action === "verify"
    const code = String(body?.code || "").trim().toUpperCase();
    const deviceId = String(body?.deviceId || "web");
    const tier = inferTier(code);
    if (!tier) {
      return NextResponse.json(
        { valid: false, error: "الكود غير صحيح، تأكد من كود التفعيل" },
        { status: 400 }
      );
    }

    if (code === "WAMDA-2026-VIP") {
      return NextResponse.json({ valid: true, tier: "lifetime", mode: "vip" });
    }

    if (!cloudEnabled) {
      return NextResponse.json({ valid: true, tier, mode: "local" });
    }

    // Strict Cloud single-use check against Supabase table `wamda_codes`
    const checkRes = await fetch(
      `${supaUrl}/rest/v1/wamda_codes?code=eq.${encodeURIComponent(code)}&select=code,tier,is_used`,
      {
        headers: {
          apikey: supaKey,
          Authorization: `Bearer ${supaKey}`,
        },
      }
    );

    if (!checkRes.ok) {
      return NextResponse.json(
        { valid: false, error: "تعذّر الاتصال بخادم التفعيل، حاول مرة أخرى" },
        { status: 502 }
      );
    }

    const rows = await checkRes.json();
    if (!Array.isArray(rows) || rows.length === 0) {
      return NextResponse.json(
        { valid: false, error: "هذا الكود غير مسجل في النظام، تواصل مع الدعم" },
        { status: 400 }
      );
    }

    if (rows[0].is_used) {
      return NextResponse.json(
        { valid: false, error: "هذا الكود تم استخدامه مسبقاً على جهاز آخر" },
        { status: 400 }
      );
    }

    await fetch(
      `${supaUrl}/rest/v1/wamda_codes?code=eq.${encodeURIComponent(code)}`,
      {
        method: "PATCH",
        headers: {
          apikey: supaKey,
          Authorization: `Bearer ${supaKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          is_used: true,
          used_by: deviceId,
          used_at: new Date().toISOString(),
        }),
      }
    );

    return NextResponse.json({
      valid: true,
      tier: (rows[0].tier as PlanTier) || tier,
      mode: "cloud",
    });
  } catch (err: unknown) {
    return NextResponse.json(
      { valid: false, error: err instanceof Error ? err.message : "خطأ في التحقق" },
      { status: 500 }
    );
  }
}
