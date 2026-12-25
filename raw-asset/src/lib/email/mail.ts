import "server-only";
import { sendEmail, textFromHtmlSafe } from "./index";
import {
  downloadAvailableEmail,
  orderConfirmationEmail,
  passwordResetEmail,
  paymentFailedEmail,
  productUpdateEmail,
  securityAlertEmail,
  verificationEmail,
  welcomeEmail,
} from "./templates";
import type { EmailMessage } from "./types";
import { env } from "../env";

type Recipient = { email: string; name: string };

async function deliver(message: Omit<EmailMessage, "text" | "kind"> & { kind: string }) {
  return sendEmail({ ...message, text: textFromHtmlSafe(message.html) });
}

export async function sendVerificationCode(user: Recipient, code: string) {
  await deliver({
    to: user.email,
    subject: "Your Raw Asset verification code",
    html: verificationEmail(user.name, code),
    kind: "verification",
  });
}

export async function sendWelcome(user: Recipient) {
  await deliver({
    to: user.email,
    subject: "Welcome to Raw Asset",
    html: welcomeEmail(user.name),
    kind: "welcome",
  });
}

export async function sendPasswordReset(user: Recipient, token: string) {
  const url = `${env.appUrl}/reset-password?token=${encodeURIComponent(token)}`;
  await deliver({
    to: user.email,
    subject: "Reset your Raw Asset password",
    html: passwordResetEmail(user.name, url),
    kind: "password-reset",
  });
}

export async function sendOrderConfirmation(
  user: Recipient,
  order: { number: string; total: number; paidAt: Date | null },
  lines: { name: string; license?: string | null; price: number }[],
) {
  await deliver({
    to: user.email,
    subject: `Order ${order.number} confirmed — Raw Asset`,
    html: orderConfirmationEmail(user.name, order.number, lines, order.total, order.paidAt ?? new Date()),
    kind: "order-confirmation",
  });
}

export async function sendPaymentFailed(user: Recipient, orderNumber: string) {
  await deliver({
    to: user.email,
    subject: `Payment failed for order ${orderNumber}`,
    html: paymentFailedEmail(user.name, orderNumber),
    kind: "payment-failed",
  });
}

export async function sendDownloadAvailable(user: Recipient, productName: string, orderId: string) {
  await deliver({
    to: user.email,
    subject: `${productName} is ready to download`,
    html: downloadAvailableEmail(user.name, productName, orderId),
    kind: "download-available",
  });
}

export async function sendProductUpdate(
  user: Recipient,
  productName: string,
  version: string,
  notes?: string,
) {
  await deliver({
    to: user.email,
    subject: `${productName} ${version} — free update available`,
    html: productUpdateEmail(user.name, productName, version, notes),
    kind: "product-update",
  });
}

export async function sendSecurityAlert(user: Recipient, message: string) {
  await deliver({
    to: user.email,
    subject: "Security notice — Raw Asset",
    html: securityAlertEmail(user.name, message),
    kind: "security",
  });
}
