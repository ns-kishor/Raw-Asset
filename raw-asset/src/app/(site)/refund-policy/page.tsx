import Link from "next/link";
import { LegalPage } from "@/components/marketing/LegalPage";
import { env } from "@/lib/env";
import { buildMetadata } from "@/lib/seo";

export const metadata = buildMetadata({
  title: "Refund Policy",
  description:
    "Raw Asset's refund policy for digital products — what can be refunded, what cannot, and how to request one.",
  path: "/refund-policy",
});

export default function RefundPolicyPage() {
  return (
    <LegalPage
      title="Refund Policy"
      updatedAt="December 22, 2026"
      toc="refund-policy"
      intro={
        <p>
          Digital products are delivered instantly and can be downloaded immediately, which makes
          them different from physical goods. This policy explains when we refund, when we do not,
          and how to request help. Your statutory rights are not affected.
        </p>
      }
      sections={[
        {
          id: "digital-goods",
          heading: "1. Digital goods and your rights",
          body: (
            <>
              <p>
                By purchasing, you receive immediate access to digital content. In many
                jurisdictions, the right to withdraw from a digital purchase ends once downloading
                begins, provided you were informed of this and consented. Where local law gives you
                a longer or unconditional right, that law prevails.
              </p>
              <p>
                Nothing in this policy limits rights you have under consumer law, including rights
                relating to faulty or misdescribed goods.
              </p>
            </>
          ),
        },
        {
          id: "when-we-refund",
          heading: "2. When we will refund",
          body: (
            <ul>
              <li>A duplicate charge or accidental double purchase of the same asset.</li>
              <li>The files are corrupted, incomplete or inaccessible, and we cannot fix the problem.</li>
              <li>The product is materially different from its description, and the difference was not disclosed.</li>
              <li>A payment was taken but the order never became available in your account.</li>
              <li>A charge you did not authorize (after we verify the claim with the payment provider).</li>
            </ul>
          ),
        },
        {
          id: "when-we-dont",
          heading: "3. When we do not refund",
          body: (
            <ul>
              <li>Change of mind after the file has been downloaded.</li>
              <li>Not reading the listed requirements or compatibility information before buying.</li>
              <li>Lack of expertise or software needed to use the product as described.</li>
              <li>Requesting a different license tier after purchase (contact us and we may offer an upgrade path instead).</li>
              <li>Purchasing the wrong product when the correct one was clearly listed.</li>
            </ul>
          ),
        },
        {
          id: "process",
          heading: "4. How to request a refund",
          body: (
            <>
              <p>
                Contact us at <a href={`mailto:${env.supportEmail}`}>{env.supportEmail}</a> or via the{" "}
                <Link href="/contact">support form</Link> within 14 days of purchase. Include the order
                number, the product name and a description of the problem. For defective files,
                attach a screenshot or describe the error.
              </p>
              <p>
                We review requests within two business days. Approved refunds are issued to the
                original payment method and typically appear within 5–10 business days, depending
                on your bank.
              </p>
            </>
          ),
        },
        {
          id: "exceptions",
          heading: "5. Good-faith exceptions",
          body: (
            <p>
              We handle requests individually. If a purchase was clearly a mistake, a file did not
              work as advertised, or you experienced an accessibility issue, tell us. We would
              rather solve the problem than hide behind a policy. Conversely, we may decline
              repeated refunds or requests that indicate misuse.
            </p>
          ),
        },
        {
          id: "licence",
          heading: "6. What happens to your license",
          body: (
            <p>
              If a refund is issued, the license for that product ends. You must stop using and
              delete the files. If files were already downloaded, we may ask you to confirm
              deletion in writing. Free updates and download access end with the license.
            </p>
          ),
        },
        {
          id: "contact",
          heading: "7. Contact",
          body: (
            <p>
              Refund and billing questions: <a href={`mailto:${env.supportEmail}`}>{env.supportEmail}</a>. Have
              your order number ready. We reply within one business day.
            </p>
          ),
        },
      ]}
    />
  );
}
