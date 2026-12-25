import "server-only";
import crypto from "node:crypto";
import { env } from "../env";
import { sign, timingSafeEqual } from "../security";
import type { ChargeInput, ChargeResult, PaymentProvider } from "./types";

const TEST_CARDS: Record<string, string> = {
  "4242424242424242": "succeeds",
  "4000000000000002": "declined",
  "4000000000009995": "insufficient_funds",
  "4000000000000069": "expired",
};

function normalizeCard(number: string): string {
  return number.replace(/\s+/g, "");
}

function cardBrand(number: string): string {
  if (/^4/.test(number)) return "Visa";
  if (/^(5[1-5]|2[2-7])/.test(number)) return "Mastercard";
  if (/^3[47]/.test(number)) return "Amex";
  return "Card";
}

/** Built-in test gateway. Never enabled with real credentials. */
export class SandboxPaymentProvider implements PaymentProvider {
  readonly name = "sandbox";

  async charge(input: ChargeInput): Promise<ChargeResult> {
    const card = input.card;
    if (!card) {
      return {
        status: "failed",
        providerRef: "",
        message: "Card details are required.",
      };
    }

    await new Promise((resolve) => setTimeout(resolve, 650));

    const number = normalizeCard(card.number);
    if (number.length < 13 || number.length > 19) {
      return this.failure("card_number_invalid", "Enter a valid card number.");
    }

    const [mm, yy] = card.expiry.split("/").map((part) => Number(part));
    const now = new Date();
    const century = Math.floor(now.getFullYear() / 100) * 100;
    const expiresAt = new Date(century + yy, mm, 1);
    if (!mm || !yy || expiresAt <= now) {
      return this.failure("card_expired", "This card has expired. Use a different card.");
    }

    if (!/^\d{3,4}$/.test(card.cvc)) {
      return this.failure("cvc_invalid", "Enter a valid security code.");
    }

    const outcome = TEST_CARDS[number] ?? "succeeds";
    if (outcome === "declined") {
      return this.failure("card_declined", "Your card was declined. Try another payment method.");
    }
    if (outcome === "insufficient_funds") {
      return this.failure("insufficient_funds", "Your card has insufficient funds.");
    }
    if (outcome === "expired") {
      return this.failure("card_expired", "This card has expired. Use a different card.");
    }

    const providerRef = `sb_${crypto.randomBytes(9).toString("hex")}`;
    const receiptSignature = this.signReceipt(input, providerRef);

    return {
      status: "succeeded",
      providerRef,
      message: `Approved · ${cardBrand(number)} ending ${number.slice(-4)}`,
      receiptSignature,
    };
  }

  /** Receipt signed with the server secret — verified before access is granted. */
  signReceipt(input: ChargeInput, providerRef: string): string {
    return sign([input.orderId, input.orderNumber, input.amountMinor, input.currency, providerRef].join(":"), env.authSecret);
  }

  verifyReceipt(input: ChargeInput, result: ChargeResult): boolean {
    if (!result.receiptSignature) return false;
    const expected = this.signReceipt(input, result.providerRef);
    return timingSafeEqual(expected, result.receiptSignature);
  }

  private failure(code: string, message: string): ChargeResult {
    return { status: "failed", providerRef: `err_${code}`, message };
  }
}
