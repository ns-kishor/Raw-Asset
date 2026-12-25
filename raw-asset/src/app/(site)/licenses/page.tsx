import Link from "next/link";
import { LegalPage } from "@/components/marketing/LegalPage";
import { db } from "@/lib/db";
import { env } from "@/lib/env";
import { buildMetadata } from "@/lib/seo";

export const metadata = buildMetadata({
  title: "License Policy",
  description:
    "Understand Raw Asset's Personal, Commercial and Extended licenses, including what you can and cannot do with purchased assets.",
  path: "/licenses",
});

export default async function LicensePolicyPage() {
  const licenses = await db.license.findMany({ orderBy: { displayOrder: "asc" } });

  return (
    <LegalPage
      title="License Policy"
      updatedAt="December 22, 2026"
      toc="licenses"
      intro={
        <p>
          Every asset on Raw Asset is licensed, not sold. The license you choose at checkout defines
          what you can do with the files. Terms are shown before you pay, and the price of each tier
          is set per product. If you need something beyond the available tiers, contact us before
          purchasing.
        </p>
      }
      sections={[
        {
          id: "how-it-works",
          heading: "1. How licensing works",
          body: (
            <>
              <p>
                Each product offers one or more license tiers. At checkout you select the tier that
                matches your use. The tier, its price and its terms are recorded on your order and
                are available from your account.
              </p>
              <p>
                A license is granted to the purchaser (an individual or a company). If you buy as a
                company, the license belongs to the company and its employees may use it within the
                seat limits described below.
              </p>
            </>
          ),
        },
        {
          id: "tiers",
          heading: "2. License tiers",
          body: (
            <div className="mt-3 space-y-3">
              {licenses.map((license) => (
                <div key={license.id} className="rounded-xl border border-ink/8 bg-chalk/60 p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-[14px] font-semibold text-ink">{license.name}</h3>
                    <div className="flex flex-wrap gap-1.5">
                      <span className="rounded-full bg-white px-2 py-0.5 text-[10px] font-medium text-ink/55">
                        {license.commercialUse ? "Commercial use" : "Non-commercial"}
                      </span>
                      <span className="rounded-full bg-white px-2 py-0.5 text-[10px] font-medium text-ink/55">
                        {license.resaleAllowed ? "Resale allowed" : "No resale"}
                      </span>
                    </div>
                  </div>
                  <p className="mt-2 text-[13px] leading-relaxed text-ink/60">{license.description}</p>
                  <p className="mt-1.5 text-[11px] text-ink/40">Price is set per product at checkout.</p>
                </div>
              ))}
            </div>
          ),
        },
        {
          id: "allowed",
          heading: "3. What every license allows",
          body: (
            <ul>
              <li>Use the asset in projects within the scope of the selected tier.</li>
              <li>Modify colors, text and layout to fit your project.</li>
              <li>Use the asset in both personal and client work where the tier permits commercial use.</li>
              <li>Download and keep an unlimited number of copies for your own backups within the seat limits.</li>
              <li>Receive free updates to the product for as long as it remains available.</li>
            </ul>
          ),
        },
        {
          id: "not-allowed",
          heading: "4. What no license allows",
          body: (
            <ul>
              <li>Reselling, sublicensing or redistributing the asset itself, in whole or in part, as stock or as a template product.</li>
              <li>Sharing download links or files with people who are not covered by the license.</li>
              <li>Uploading the asset to another marketplace or file-sharing service.</li>
              <li>Claiming authorship or registering the asset as your own intellectual property.</li>
              <li>Using the asset in unlawful, defamatory or harmful content.</li>
              <li>Removing or altering watermarks or copyright notices.</li>
            </ul>
          ),
        },
        {
          id: "seats",
          heading: "5. Seats and teams",
          body: (
            <p>
              Personal licenses are for one individual. Commercial licenses allow up to five seats
              within one company or team. Extended licenses allow up to 25 seats and permit broader
              commercial deployment. Seats are counted as individuals actively using the files; you
              do not need a separate license per project. Contractors working on your behalf may use
              the asset only if they are covered by your seat allocation.
            </p>
          ),
        },
        {
          id: "updates",
          heading: "6. Updates and support",
          body: (
            <p>
              When a product is updated, previous purchasers can download the new version from
              their library at no extra cost. Updates are tied to the license tier you purchased;
              if a new version introduces a different license model, your original terms continue to
              apply to the version you purchased.
            </p>
          ),
        },
        {
          id: "enforcement",
          heading: "7. Verification and enforcement",
          body: (
            <p>
              Downloads are logged and linked to your account and order. If we detect
              redistribution or use outside the license, we may contact you, suspend access, or
              pursue remedies. We investigate credible reports and give you the opportunity to
              respond.
            </p>
          ),
        },
        {
          id: "refunds",
          heading: "8. Refunds and license termination",
          body: (
            <p>
              A refund ends the license for the affected product, and you must delete the files.
              See our <Link href="/refund-policy">Refund Policy</Link> for details. If a license is
              terminated for breach, no refund is due for the breach period.
            </p>
          ),
        },
        {
          id: "contact",
          heading: "9. Questions",
          body: (
            <p>
              Unsure which license you need? Email{" "}
              <a href={`mailto:${env.supportEmail}`}>{env.supportEmail}</a> with a short description
              of your use and we will recommend the right tier.
            </p>
          ),
        },
      ]}
    />
  );
}
