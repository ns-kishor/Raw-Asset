"use client";

import { useActionState, useEffect } from "react";
import { Button } from "@/components/ui/Button";
import { Field, Input, Textarea } from "@/components/ui/Input";
import { useToast } from "@/components/ui/Toast";
import { contactAction, type ContactActionState } from "@/app/actions/contact";

export function ContactForm() {
  const [state, formAction, pending] = useActionState<ContactActionState, FormData>(contactAction, null);
  const toast = useToast();

  useEffect(() => {
    if (state?.success) toast.push({ title: "Message sent", description: state.success });
    if (state?.error) toast.push({ title: "Message not sent", description: state.error, variant: "error" });
  }, [state?.success, state?.error, toast]);

  if (state?.success) {
    return (
      <div className="rounded-2xl border border-[#cfe6d8] bg-[#f1f8f4] p-5 text-sm leading-relaxed text-[#1c6b3c]">
        {state.success}
      </div>
    );
  }

  return (
    <form action={formAction} className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-2">
        <Field label="Your name" htmlFor="contact-name" error={state?.error}>
          <Input id="contact-name" name="name" required minLength={2} maxLength={80} placeholder="Alex Rivera" autoComplete="name" />
        </Field>
        <Field label="Email address" htmlFor="contact-email">
          <Input id="contact-email" name="email" type="email" required placeholder="you@example.com" autoComplete="email" />
        </Field>
      </div>
      <Field label="Subject" htmlFor="contact-subject">
        <Input id="contact-subject" name="subject" required minLength={3} maxLength={120} placeholder="Question about a license" />
      </Field>
      <Field label="How can we help?" htmlFor="contact-message" hint="Include an order number if it’s about a purchase">
        <Textarea id="contact-message" name="message" required minLength={20} maxLength={4000} placeholder="Tell us what you need…" />
      </Field>

      <div className="hidden" aria-hidden>
        <label htmlFor="contact-company">Company</label>
        <input id="contact-company" name="company" tabIndex={-1} autoComplete="off" />
      </div>

      <Button type="submit" size="lg" loading={pending}>
        Send message
      </Button>
    </form>
  );
}
