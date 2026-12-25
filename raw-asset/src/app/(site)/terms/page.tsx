import Link from "next/link";
import { LegalPage } from "@/components/marketing/LegalPage";
import { env } from "@/lib/env";
import { buildMetadata } from "@/lib/seo";

export const metadata = buildMetadata({
  title: "Terms & Conditions",
  description:
    "The terms that govern your use of Raw Asset, including purchases, licensing, refunds and acceptable use.",
  path: "/terms",
});

export default function TermsPage() {
  return (
    <LegalPage
      title="Terms & Conditions"
      updatedAt="December 22, 2026"
      toc="terms"
      intro={
        <p>
          These terms govern your access to and use of the Raw Asset website and marketplace. By
          browsing, creating an account or purchasing an asset you agree to these terms. If you do
          not agree, please do not use the site.
        </p>
      }
      sections={[
        {
          id: "accounts",
          heading: "1. Accounts",
          body: (
            <ul>
              <li>You must provide accurate information and keep your credentials secure.</li>
              <li>You are responsible for activity under your account.</li>
              <li>One account per person. Email addresses must be unique and verified.</li>
              <li>We may suspend accounts that abuse the service, violate these terms or threaten the security of others.</li>
            </ul>
          ),
        },
        {
          id: "purchases",
          heading: "2. Purchases and pricing",
          body: (
            <>
              <p>
                All prices are displayed before purchase. Prices may change without notice, but
                changes do not affect orders already completed. You are responsible for any taxes
                applicable in your jurisdiction.
              </p>
              <p>
                An order is formed when payment is confirmed. We may refuse or cancel an order if
                the price was clearly incorrect, the product is unavailable, or fraud is suspected.
              </p>
            </>
          ),
        },
        {
          id: "digital-delivery",
          heading: "3. Digital delivery",
          body: (
            <>
              <p>
                Purchased files are delivered electronically to your account. Access requires a
                paid order and a verified session. Download links are short-lived and signed; do
                not share them. Unauthorized redistribution is a breach of the license terms.
              </p>
              <p>
                We may update products over time. Updates are free for previous purchasers unless a
                listing states otherwise. Availability of a product does not affect your right to
                download files you already own.
              </p>
            </>
          ),
        },
        {
          id: "licensing",
          heading: "4. Licenses",
          body: (
            <p>
              Every product is licensed, not sold. The license you select at checkout governs how you
              may use the files. Read the full{" "}
              <Link href="/licenses">License Policy</Link> before purchasing. If you need usage
              beyond the available tiers, contact us before buying.
            </p>
          ),
        },
        {
          id: "refunds",
          heading: "5. Refunds",
          body: (
            <p>
              Because digital goods can be downloaded immediately, refunds are limited. See the{" "}
              <Link href="/refund-policy">Refund Policy</Link> for the cases in which we refund and
              the process to request one. Statutory rights remain unaffected.
            </p>
          ),
        },
        {
          id: "acceptable-use",
          heading: "6. Acceptable use",
          body: (
            <ul>
              <li>Do not reverse-engineer, resell or redistribute files beyond your license.</li>
              <li>Do not attempt to bypass payment, download authorization or access controls.</li>
              <li>Do not use the service to distribute malware or illegal content.</li>
              <li>Do not scrape the catalog at scale or overload the service.</li>
              <li>Do not impersonate others or submit false information.</li>
            </ul>
          ),
        },
        {
          id: "reviews",
          heading: "7. Reviews and content",
          body: (
            <p>
              Only verified purchasers may review a product, once per purchase. You grant us a
              non-exclusive right to display your review on the site. We may remove content that is
              abusive, misleading or unrelated. Reviews reflect individual experiences and are not
              endorsements by Raw Asset.
            </p>
          ),
        },
        {
          id: "ip",
          heading: "8. Intellectual property",
          body: (
            <p>
              The Raw Asset name, logo, site design and curated catalog are owned by Raw Asset.
              Products are owned by their creators and licensed to you under the selected tier.
              Nothing in these terms transfers ownership of any product to you.
            </p>
          ),
        },
        {
          id: "availability",
          heading: "9. Availability and changes",
          body: (
            <p>
              We work to keep the site available but do not guarantee uninterrupted access. We may
              add, change or remove features or products. Purchased files remain available in your
              account as described above.
            </p>
          ),
        },
        {
          id: "disclaimer",
          heading: "10. Disclaimers",
          body: (
            <p>
              The site and products are provided “as is” and “as available”. To the extent permitted
              by law, we disclaim warranties of merchantability, fitness for a particular purpose and
              non-infringement. We do not guarantee that a product will meet your specific
              requirements or produce a particular result. Always check the product page for
              compatibility before purchasing.
            </p>
          ),
        },
        {
          id: "liability",
          heading: "11. Limitation of liability",
          body: (
            <p>
              To the maximum extent permitted by law, Raw Asset is not liable for indirect,
              incidental, special or consequential damages, including lost profits or data, arising
              from your use of the site or products. Our total liability for a claim shall not
              exceed the amount you paid for the product giving rise to the claim. Nothing limits
              liability that cannot be limited by law.
            </p>
          ),
        },
        {
          id: "law",
          heading: "12. Governing law",
          body: (
            <p>
              These terms are governed by the laws of the operator&apos;s principal place of
              business, without regard to conflict-of-law rules. If you are a consumer, mandatory
              protections of your country of residence apply.
            </p>
          ),
        },
        {
          id: "contact",
          heading: "13. Contact",
          body: (
            <p>
              Questions about these terms: <a href={`mailto:${env.supportEmail}`}>{env.supportEmail}</a>{" "}
              or our <Link href="/contact">support page</Link>.
            </p>
          ),
        },
      ]}
    />
  );
}
