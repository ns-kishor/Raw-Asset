"use client";

import { useActionState, useEffect, useState } from "react";
import { Lock, ShieldCheck, CreditCard } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Field, Input } from "@/components/ui/Input";
import { placeOrderAction, type CheckoutState } from "@/app/actions/checkout";
import { formatMoney } from "@/lib/format";
import { useToast } from "@/components/ui/Toast";

export type CheckoutItem = {
  id: string;
  name: string;
  slug: string;
  licenseName: string | null;
  price: number;
  image: string;
};

export function CheckoutForm({
  items,
  subtotal,
  discount,
  total,
  email,
  name,
  sandbox,
}: {
  items: CheckoutItem[];
  subtotal: number;
  discount: number;
  total: number;
  email: string;
  name: string;
  sandbox: boolean;
}) {
  const [state, formAction, pending] = useActionState<CheckoutState, FormData>(placeOrderAction, {});
  const toast = useToast();
  const [cardNumber, setCardNumber] = useState("");
  const [expiry, setExpiry] = useState("");
  const [cvc, setCvc] = useState("");

  const fieldErrors = state.fieldErrors ?? {};

  useEffect(() => {
    if (state.error) {
      toast.push({ title: "Payment could not be completed", description: state.error, variant: "error" });
    }
  }, [state.error, state.fieldErrors, toast]);

  return (
    <form action={formAction} className="space-y-6">
      <div className="rounded-2xl border border-ink/8 bg-white p-5">
        <h2 className="flex items-center gap-2 text-sm font-semibold">
          <CreditCard className="h-4 w-4" /> Payment details
        </h2>
        <p className="mt-1 text-xs leading-relaxed text-ink/50">
          Paying as <span className="font-medium text-ink/70">{name}</span> · {email}. This is a
          digital purchase — no shipping required.
        </p>

        <div className="mt-4 space-y-4">
          <Field label="Card number" htmlFor="card-number" error={fieldErrors.cardNumber}>
            <Input
              id="card-number"
              name="cardNumber"
              inputMode="numeric"
              autoComplete="cc-number"
              placeholder="1234 5678 9012 3456"
              required
              value={cardNumber}
              onChange={(event) => {
                const digits = event.target.value.replace(/\D/g, "").slice(0, 19);
                setCardNumber(digits.replace(/(\d{4})(?=\d)/g, "$1 "));
              }}
            />
          </Field>
          <Field label="Name on card" htmlFor="card-name" error={fieldErrors.cardName}>
            <Input id="card-name" name="cardName" autoComplete="cc-name" placeholder="Alex Rivera" required />
          </Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Expiry (MM/YY)" htmlFor="card-expiry" error={fieldErrors.expiry}>
              <Input
                id="card-expiry"
                name="expiry"
                inputMode="numeric"
                autoComplete="cc-exp"
                placeholder="MM/YY"
                required
                value={expiry}
                onChange={(event) => {
                  const digits = event.target.value.replace(/\D/g, "").slice(0, 4);
                  setExpiry(digits.length > 2 ? `${digits.slice(0, 2)}/${digits.slice(2)}` : digits);
                }}
              />
            </Field>
            <Field label="CVC" htmlFor="card-cvc" error={fieldErrors.cvc}>
              <Input
                id="card-cvc"
                name="cvc"
                inputMode="numeric"
                autoComplete="cc-csc"
                placeholder="123"
                required
                maxLength={4}
                value={cvc}
                onChange={(event) => setCvc(event.target.value.replace(/\D/g, "").slice(0, 4))}
              />
            </Field>
          </div>
        </div>

        {sandbox ? (
          <div className="mt-4 space-y-2 rounded-xl border border-ink/8 bg-chalk p-3.5 text-xs leading-relaxed text-ink/60">
            <p className="font-semibold text-ink/75">Sandbox gateway</p>
            <div className="flex flex-wrap gap-1.5">
              <span className="rounded-lg bg-white px-2 py-1 font-mono text-[11px] text-ink/75">4242 4242 4242 4242 · approves</span>
              <span className="rounded-lg bg-white px-2 py-1 font-mono text-[11px] text-ink/75">4000 0000 0000 0002 · declines</span>
            </div>
            <p>Any future expiry date and any CVC will work.</p>
          </div>
        ) : null}
      </div>

      <div className="rounded-2xl border border-ink/8 bg-white p-5">
        <h2 className="text-sm font-semibold">Order summary</h2>
        <ul className="mt-3 divide-y divide-ink/6">
          {items.map((item) => (
            <li key={item.id} className="flex items-center gap-3 py-3">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={item.image} alt="" width={64} height={48} className="h-12 w-16 rounded-lg border border-ink/8 object-cover" />
              <div className="min-w-0 flex-1">
                <p className="truncate text-[13px] font-medium">{item.name}</p>
                {item.licenseName ? <p className="text-[11px] text-ink/45">{item.licenseName}</p> : null}
              </div>
              <span className="text-[13px] font-semibold">{formatMoney(item.price)}</span>
            </li>
          ))}
        </ul>
        <dl className="mt-3 space-y-1.5 border-t border-ink/8 pt-3 text-[13px]">
          <div className="flex justify-between text-ink/55">
            <dt>Subtotal</dt>
            <dd>{formatMoney(subtotal)}</dd>
          </div>
          {discount > 0 ? (
            <div className="flex justify-between text-[#1c6b3c]">
              <dt>Discount</dt>
              <dd>−{formatMoney(discount)}</dd>
            </div>
          ) : null}
          <div className="flex justify-between border-t border-ink/8 pt-2 text-[15px] font-semibold">
            <dt>Total</dt>
            <dd>{formatMoney(total)}</dd>
          </div>
        </dl>
      </div>

      <label className="flex items-start gap-2.5 text-[13px] leading-relaxed text-ink/65">
        <input type="checkbox" name="termsAccepted" required className="mt-0.5 h-4.5 w-4.5 rounded border-ink/25 accent-ink" />
        <span>
          I agree to the{" "}
          <a href="/terms" className="underline underline-offset-2 hover:text-ink">Terms &amp; Conditions</a>{" "}
          and{" "}
          <a href="/refund-policy" className="underline underline-offset-2 hover:text-ink">Refund Policy</a>.
        </span>
      </label>

      {state.error ? (
        <p role="alert" className="rounded-xl border border-[#f0cdc9] bg-[#fdf4f3] px-3.5 py-2.5 text-[13px] text-[#b42318]">
          {state.error}
        </p>
      ) : null}

      <Button type="submit" size="lg" loading={pending} className="w-full">
        <Lock className="h-4 w-4" /> Pay {formatMoney(total)}
      </Button>

      <p className="flex items-center justify-center gap-1.5 text-center text-[11px] leading-relaxed text-ink/40">
        <ShieldCheck className="h-3.5 w-3.5" />
        Payments are verified server-side. Files unlock only after confirmation.
      </p>
    </form>
  );
}
