import { NextRequest, NextResponse } from "next/server";

type PlanTier = "starter" | "pro" | "agency" | "lifetime";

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
    const body = await req.json();
    const action = String(body?.action || "verify");
    const supaUrl = (process.env.SUPABASE_URL || "").replace(/\/$/, "");
    const supaKey = process.env.SUPABASE_SERVICE_ROLE_KEY || "";
    const cloudEnabled = Boolean(supaUrl && supaKey);

    if (action === "status") {
      return NextResponse.json({ cloudEnabled });
    }

    if (action === "register") {
      const code = String(body?.code || "").trim().toUpperCase();
      const tier = String(body?.tier || "pro");
      const pin = String(body?.pin || "");
      if (pin !== "2026") {
        return NextResponse.json({ error: "غير مصرح" }, { status: 403 });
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

    if (code === "WAMDA-2026-VIP" || !cloudEnabled) {
      return NextResponse.json({ valid: true, tier, mode: cloudEnabled ? "vip" : "local" });
    }

    // Cloud single-use check against Supabase table `wamda_codes`
    const checkRes = await fetch(
      `${supaUrl}/rest/v1/wamda_codes?code=eq.${encodeURIComponent(code)}&select=code,tier,is_used`,
      {
        headers: {
          apikey: supaKey,
          Authorization: `Bearer ${supaKey}`,
        },
      }
    );

    if (checkRes.ok) {
      const rows = await checkRes.json();
      if (Array.isArray(rows) && rows.length > 0) {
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
      }
    }

    return NextResponse.json({ valid: true, tier, mode: "fallback" });
  } catch (err: unknown) {
    return NextResponse.json(
      { valid: false, error: err instanceof Error ? err.message : "خطأ في التحقق" },
      { status: 500 }
    );
  }
}
