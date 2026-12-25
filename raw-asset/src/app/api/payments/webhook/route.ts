import { NextRequest, NextResponse } from "next/server";
import { env } from "@/lib/env";
import { handleStripeEvent } from "@/lib/payments";
import { verifyStripeWebhookSignature, type StripeEvent } from "@/lib/payments/stripe";

export async function POST(request: NextRequest) {
  if (env.paymentProvider !== "stripe") {
    return NextResponse.json(
      { error: "Webhook is only enabled for the Stripe provider." },
      { status: 501 },
    );
  }

  const body = await request.text();
  const signature = request.headers.get("stripe-signature");

  if (!verifyStripeWebhookSignature(body, signature)) {
    return NextResponse.json({ error: "Invalid signature." }, { status: 400 });
  }

  try {
    const event = JSON.parse(body) as StripeEvent;
    const result = await handleStripeEvent(event);
    return NextResponse.json(result);
  } catch (error) {
    console.error("Webhook processing failed:", error);
    return NextResponse.json({ error: "Webhook handler failed." }, { status: 500 });
  }
}
