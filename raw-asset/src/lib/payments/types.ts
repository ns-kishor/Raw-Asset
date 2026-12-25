export type ChargeStatus = "succeeded" | "failed" | "requires_action";

export type CardDetails = {
  number: string;
  name: string;
  expiry: string; // MM/YY
  cvc: string;
};

export type ChargeInput = {
  orderId: string;
  orderNumber: string;
  amountMinor: number;
  currency: string;
  customerEmail: string;
  customerName: string;
  method: "card";
  card?: CardDetails;
  description?: string;
};

export type ChargeResult = {
  status: ChargeStatus;
  providerRef: string;
  message: string;
  receiptSignature?: string;
  clientSecret?: string;
};

export interface PaymentProvider {
  readonly name: string;
  charge(input: ChargeInput): Promise<ChargeResult>;
}
