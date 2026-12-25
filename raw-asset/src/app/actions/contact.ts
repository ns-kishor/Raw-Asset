"use server";

import { headers } from "next/headers";
import { db } from "@/lib/db";
import { env } from "@/lib/env";
import { contactSchema } from "@/lib/validation";
import { getClientIp, rateLimit } from "@/lib/security";
import { sendEmail } from "@/lib/email";
import { textFromHtmlSafe } from "@/lib/email";

export type ContactActionState = { error?: string | null; success?: string } | null;

export async function contactAction(_prev: ContactActionState, formData: FormData): Promise<ContactActionState> {
  const ip = getClientIp(await headers());
  if (!rateLimit(`contact:${ip}`, 4, 10 * 60_000).success) {
    return { error: "Too many messages. Please try again later." };
  }

  if (formData.get("company")) {
    // Honeypot filled — silently accept.
    return { success: "Thanks — your message was sent." };
  }

  const parsed = contactSchema.safeParse({
    name: formData.get("name"),
    email: formData.get("email"),
    subject: formData.get("subject"),
    message: formData.get("message"),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Please check your message." };
  }

  await db.contactMessage.create({
    data: {
      name: parsed.data.name,
      email: parsed.data.email,
      subject: parsed.data.subject,
      message: parsed.data.message,
    },
  });

  await sendEmail({
    to: env.supportEmail,
    subject: `Support request: ${parsed.data.subject}`,
    html: `<p><strong>${parsed.data.name}</strong> (${parsed.data.email}) sent a message via the contact form.</p><p><strong>Subject:</strong> ${parsed.data.subject}</p><blockquote style="border-left:3px solid #0A0A0A;padding-left:12px;color:#3a3a3a">${parsed.data.message.replace(/</g, "&lt;").replace(/\n/g, "<br>")}</blockquote>`,
    text: textFromHtmlSafe(parsed.data.message),
    kind: "contact",
  });

  return { success: "Thanks — your message is on its way. We usually reply within one business day." };
}
