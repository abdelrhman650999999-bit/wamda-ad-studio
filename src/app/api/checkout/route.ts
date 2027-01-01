export const maxDuration = 45;
import { NextRequest, NextResponse } from "next/server";
import { stripe, PLANS, PlanKey } from "@/lib/stripe";

export async function POST(req: NextRequest) {
  try {
    if (!stripe) {
      return NextResponse.json(
        { error: "مفتاح STRIPE_SECRET_KEY غير مضاف في .env.local" },
        { status: 500 }
      );
    }

    const { planKey, userEmail, userId } = (await req.json()) as {
      planKey: PlanKey;
      userEmail?: string;
      userId?: string;
    };

    const plan = PLANS[planKey];
    if (!plan || !plan.priceId) {
      return NextResponse.json(
        { error: "الباقة غير صالحة أو معرف السعر غير مضاف في .env.local" },
        { status: 400 }
      );
    }

    const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";

    const session = await stripe.checkout.sessions.create({
      mode: "subscription",
      payment_method_types: ["card"],
      customer_email: userEmail || undefined,
      line_items: [{ price: plan.priceId, quantity: 1 }],
      metadata: {
        planKey,
        userId: userId || "",
        credits: String(plan.credits),
      },
      success_url: `${appUrl}?payment=success`,
      cancel_url: `${appUrl}?payment=cancelled`,
    });

    return NextResponse.json({ url: session.url });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "تعذر إنشاء جلسة الدفع";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
