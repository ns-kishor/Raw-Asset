import "server-only";
import { db } from "../db";
import { env } from "../env";
import type { ChargeInput, ChargeResult, PaymentProvider } from "./types";
import { SandboxPaymentProvider } from "./sandbox";
import { StripePaymentProvider } from "./stripe";
import {
  sendOrderConfirmation,
  sendPaymentFailed,
  sendDownloadAvailable,
} from "../email/mail";

export function getPaymentProvider(): PaymentProvider {
  switch (env.paymentProvider) {
    case "stripe":
      return new StripePaymentProvider();
    case "sandbox":
    default:
      return new SandboxPaymentProvider();
  }
}

export async function chargeOrder(input: ChargeInput): Promise<ChargeResult> {
  const provider = getPaymentProvider();
  const result = await provider.charge(input);

  if (provider.name === "sandbox") {
    const sandbox = provider as SandboxPaymentProvider;
    if (result.status === "succeeded" && !sandbox.verifyReceipt(input, result)) {
      return {
        status: "failed",
        providerRef: result.providerRef,
        message: "Payment receipt could not be verified. No access was granted.",
      };
    }
  }

  await db.payment.updateMany({
    where: { orderId: input.orderId, status: "PENDING" },
    data: {
      status: result.status === "succeeded" ? "PAID" : result.status === "failed" ? "FAILED" : "PROCESSING",
      providerRef: result.providerRef,
      method: "card",
      metadata: JSON.stringify({ provider: provider.name, message: result.message }),
    },
  });

  if (result.status === "succeeded") {
    await settleOrder(input.orderId, result.providerRef);
  } else if (result.status === "failed") {
    await failOrder(input.orderId, result.message);
  }

  return result;
}

/**
 * Idempotent order settlement — the only path that grants download access.
 * Called after a verified charge or an authenticated provider webhook.
 */
export async function settleOrder(orderId: string, providerRef: string) {
  const order = await db.order.findUnique({
    where: { id: orderId },
    include: { items: true, user: true, payments: true },
  });

  if (!order) throw new Error("Order not found.");
  if (order.status === "PAID") return order;

  await db.$transaction(async (tx) => {
    await tx.payment.updateMany({
      where: { orderId: order.id, status: { in: ["PENDING", "PROCESSING"] } },
      data: { status: "PAID", providerRef },
    });

    for (const item of order.items) {
      await tx.product.update({
        where: { id: item.productId },
        data: { salesCount: { increment: 1 } },
      });
    }

    const cart = await tx.cart.findUnique({ where: { userId: order.userId } });
    if (cart) await tx.cartItem.deleteMany({ where: { cartId: cart.id } });

    await tx.order.update({
      where: { id: order.id },
      data: { status: "PAID", paidAt: new Date() },
    });
  });

  const settled = await db.order.findUnique({
    where: { id: orderId },
    include: { items: true, user: true, payments: true },
  });
  if (!settled) return order;

  await sendOrderConfirmation(
    { email: settled.customerEmail, name: settled.customerName },
    { number: settled.number, total: settled.total, paidAt: settled.paidAt },
    settled.items.map((item) => ({
      name: item.productName,
      license: item.licenseName,
      price: item.price,
    })),
  );

  for (const item of settled.items) {
    await sendDownloadAvailable(
      { email: settled.customerEmail, name: settled.customerName },
      item.productName,
      settled.number,
    );
  }

  return settled;
}

export async function failOrder(orderId: string, reason: string) {
  const order = await db.order.findUnique({
    where: { id: orderId },
    include: { user: true },
  });
  if (!order || order.status === "PAID") return;

  await db.order.update({
    where: { id: orderId },
    data: { status: "FAILED" },
  });
  await db.payment.updateMany({
    where: { orderId, status: { notIn: ["PAID"] } },
    data: { status: "FAILED" },
  });

  console.warn(`Order ${order.number} failed: ${reason}`);
  await sendPaymentFailed({ email: order.customerEmail, name: order.customerName }, order.number);
}

/** Called by /api/payments/webhook after signature verification. */
export async function handleStripeEvent(event: {
  type: string;
  data: { object: { id?: string; metadata?: Record<string, string> } };
}) {
  if (event.type === "payment_intent.succeeded") {
    const intent = event.data.object;
    const orderId = intent.metadata?.order_id;
    if (orderId) await settleOrder(orderId, intent.id ?? "webhook");
    return { received: true };
  }
  if (event.type === "payment_intent.payment_failed") {
    const intent = event.data.object;
    const orderId = intent.metadata?.order_id;
    if (orderId) await failOrder(orderId, "The payment failed at the provider.");
    return { received: true };
  }
  return { received: true };
}
