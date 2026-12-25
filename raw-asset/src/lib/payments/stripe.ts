import "server-only";
import crypto from "node:crypto";
import { env } from "../env";
import type { ChargeInput, ChargeResult, PaymentProvider } from "./types";

/**
 * Stripe provider (server-side PaymentIntents).
 * Enabled when STRIPE_SECRET_KEY is set. Card collection happens client-side
 * with Stripe Elements; this provider creates and confirms PaymentIntents and
 * verifies webhook signatures in /api/payments/webhook.
 */
export class StripePaymentProvider implements PaymentProvider {
  readonly name = "stripe";

  private async request(path: string, params: Record<string, string>) {
    if (!env.stripeSecretKey) throw new Error("STRIPE_SECRET_KEY is not configured.");
    const res = await fetch(`https://api.stripe.com/v1/${path}`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${env.stripeSecretKey}`,
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: new URLSearchParams(params).toString(),
      cache: "no-store",
    });
    const data = (await res.json().catch(() => ({}))) as Record<string, unknown>;
    if (!res.ok) {
      const message = (data.error as { message?: string } | undefined)?.message ?? `Stripe error ${res.status}`;
      throw new Error(message);
    }
    return data as { id: string; client_secret?: string; status: string };
  }

  async charge(input: ChargeInput): Promise<ChargeResult> {
    const intent = await this.request("payment_intents", {
      amount: String(input.amountMinor),
      currency: input.currency.toLowerCase(),
      "metadata[order_id]": input.orderId,
      "metadata[order_number]": input.orderNumber,
      receipt_email: input.customerEmail,
      description: input.description ?? `Raw Asset order ${input.orderNumber}`,
      "automatic_payment_methods[enabled]": "true",
    });

    return {
      status: "requires_action",
      providerRef: intent.id,
      message: "Complete the payment in the secure card form.",
      clientSecret: intent.client_secret,
    };
  }
}

export function verifyStripeWebhookSignature(payload: string, signatureHeader: string | null): boolean {
  if (!env.stripeWebhookSecret || !signatureHeader) return false;
  const parts = signatureHeader.split(",").map((part) => part.split("="));
  const timestamp = parts.find(([key]) => key === "t")?.[1];
  const signature = parts.find(([key]) => key === "v1")?.[1];
  if (!timestamp || !signature) return false;

  const expected = crypto
    .createHmac("sha256", env.stripeWebhookSecret)
    .update(`${timestamp}.${payload}`)
    .digest("hex");
  return crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(signature));
}

export type StripeEvent = {
  type: string;
  data: { object: { id?: string; metadata?: Record<string, string> } };
};
