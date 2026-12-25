"use server";

import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { cartTotals, getCartEntries } from "@/lib/cart";
import { chargeOrder } from "@/lib/payments";
import { generateOrderNumber, rateLimit } from "@/lib/security";
import { checkoutSchema } from "@/lib/validation";

export type CheckoutState = {
  error?: string | null;
  fieldErrors?: Record<string, string>;
};

export async function placeOrderAction(_prev: CheckoutState, formData: FormData): Promise<CheckoutState> {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/checkout");

  const limit = rateLimit(`checkout:${user.id}`, 6, 60_000);
  if (!limit.success) {
    return { error: "Too many payment attempts. Wait a minute and try again." };
  }

  if (!user.emailVerifiedAt) {
    return { error: "Verify your email address before completing a purchase." };
  }

  const parsed = checkoutSchema.safeParse({
    cardNumber: String(formData.get("cardNumber") ?? "").replace(/\s+/g, ""),
    cardName: formData.get("cardName"),
    expiry: formData.get("expiry"),
    cvc: formData.get("cvc"),
    termsAccepted: formData.get("termsAccepted") === "on",
  });

  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = issue.path[0];
      if (key !== undefined && !(String(key) in fieldErrors)) {
        fieldErrors[String(key)] = issue.message;
      }
    }
    return { error: parsed.error.issues[0]?.message ?? "Check your payment details.", fieldErrors };
  }

  const entries = await getCartEntries(user.id);
  const available = entries.filter((entry) => entry.available);

  if (entries.length === 0) {
    return { error: "Your cart is empty." };
  }
  if (available.length !== entries.length) {
    return { error: "Some items in your cart are no longer available. Review your cart and try again." };
  }

  const totals = cartTotals(available);
  if (totals.total <= 0) {
    return { error: "Order total is invalid." };
  }

  const order = await db.order.create({
    data: {
      number: generateOrderNumber(),
      userId: user.id,
      status: "PENDING",
      subtotal: totals.subtotal,
      discount: totals.discount,
      total: totals.total,
      currency: "USD",
      customerEmail: user.email,
      customerName: user.name,
      items: {
        create: available.map((entry) => ({
          productId: entry.product.id,
          productName: entry.product.name,
          licenseId: entry.item.licenseId,
          licenseName: entry.licenseName,
          unitPrice: entry.product.originalPrice ?? entry.linePrice,
          price: entry.linePrice,
        })),
      },
      payments: {
        create: {
          provider: "sandbox",
          method: "card",
          amount: totals.total,
          currency: "USD",
          status: "PENDING",
        },
      },
    },
  });

  let result;
  try {
    result = await chargeOrder({
      orderId: order.id,
      orderNumber: order.number,
      amountMinor: totals.total,
      currency: "USD",
      customerEmail: user.email,
      customerName: user.name,
      method: "card",
      card: {
        number: parsed.data.cardNumber,
        name: parsed.data.cardName,
        expiry: parsed.data.expiry,
        cvc: parsed.data.cvc,
      },
      description: `Raw Asset order ${order.number}`,
    });
  } catch (error) {
    console.error("Payment processing failed:", error);
    redirect(`/checkout/failure/${order.number}`);
  }

  if (result.status === "succeeded") {
    redirect(`/checkout/success/${order.number}`);
  }

  if (result.status === "requires_action") {
    redirect(`/checkout/failure/${order.number}?pending=1`);
  }

  redirect(`/checkout/failure/${order.number}`);
}
