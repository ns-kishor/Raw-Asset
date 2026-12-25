import { Mail, Clock, MessageSquare, ShieldCheck, Download, ScrollText } from "lucide-react";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { ContactForm } from "@/components/marketing/ContactForm";
import { getSetting } from "@/lib/settings";
import { env } from "@/lib/env";
import { buildMetadata } from "@/lib/seo";

export const metadata = buildMetadata({
  title: "Contact & Support",
  description:
    "Get help with orders, downloads, licensing or your account. The Raw Asset support team replies within one business day.",
  path: "/contact",
});

export default async function ContactPage() {
  const supportHours = await getSetting("supportHours", "Mon–Fri, 9:00–18:00 (UTC+6)");

  return (
    <div className="container-page pt-8 sm:pt-10">
      <Breadcrumbs items={[{ name: "Contact & support", path: "/contact" }]} />

      <div className="mt-5 max-w-2xl">
        <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-ink/40">Support</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-[-0.02em] sm:text-4xl">
          How can we help?
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-ink/55">
          Questions about an order, a download or a license? Send us a message and we&apos;ll get
          back to you within one business day.
        </p>
      </div>

      <div className="mt-8 grid grid-cols-[minmax(0,1fr)] gap-8 lg:grid-cols-[1.1fr_0.9fr] lg:gap-12">
        <div className="rounded-2xl border border-ink/8 bg-white p-5 sm:p-6">
          <h2 className="text-base font-semibold">Send a message</h2>
          <p className="mb-5 mt-1 text-xs text-ink/50">
            Required fields are marked. Please include an order number for purchase questions.
          </p>
          <ContactForm />
        </div>

        <aside className="min-w-0 space-y-3">
          <div className="rounded-2xl border border-ink/8 bg-chalk p-4">
            <h3 className="flex items-center gap-2 text-sm font-semibold">
              <Clock className="h-4 w-4" /> Response time
            </h3>
            <p className="mt-1.5 text-[13px] leading-relaxed text-ink/60">
              Within one business day. Support hours: {supportHours}.
            </p>
          </div>

          <div className="rounded-2xl border border-ink/8 bg-chalk p-4">
            <h3 className="flex items-center gap-2 text-sm font-semibold">
              <Mail className="h-4 w-4" /> Email us
            </h3>
            <p className="mt-1.5 text-[13px] leading-relaxed text-ink/60">
              <a href={`mailto:${env.supportEmail}`} className="font-medium text-ink underline-offset-2 hover:underline">
                {env.supportEmail}
              </a>
              <br />
              For account and licensing questions.
            </p>
          </div>

          <div className="rounded-2xl border border-ink/8 bg-white p-4">
            <h3 className="flex items-center gap-2 text-sm font-semibold">
              <MessageSquare className="h-4 w-4" /> Common questions
            </h3>
            <ul className="mt-2 space-y-2 text-[13px] text-ink/60">
              <li>
                <a href="/account/downloads" className="inline-flex items-center gap-1.5 hover:text-ink">
                  <Download className="h-3.5 w-3.5" /> Re-download a purchased asset
                </a>
              </li>
              <li>
                <a href="/licenses" className="inline-flex items-center gap-1.5 hover:text-ink">
                  <ScrollText className="h-3.5 w-3.5" /> Understand license terms
                </a>
              </li>
              <li>
                <a href="/refund-policy" className="inline-flex items-center gap-1.5 hover:text-ink">
                  <ShieldCheck className="h-3.5 w-3.5" /> Refund policy
                </a>
              </li>
              <li>
                <a href="/account/purchases" className="inline-flex items-center gap-1.5 hover:text-ink">
                  <ShieldCheck className="h-3.5 w-3.5" /> Find an order number
                </a>
              </li>
            </ul>
          </div>

          <div className="rounded-2xl border border-ink/8 bg-white p-4">
            <h3 className="flex items-center gap-2 text-sm font-semibold">
              <ShieldCheck className="h-4 w-4" /> Before you write
            </h3>
            <p className="mt-1.5 text-[12.5px] leading-relaxed text-ink/55">
              Check the product page for requirements and compatibility. For download issues, confirm
              you&apos;re signed in to the account that made the purchase.
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}
