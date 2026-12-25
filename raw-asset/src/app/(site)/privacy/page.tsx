import Link from "next/link";
import { LegalPage } from "@/components/marketing/LegalPage";
import { env } from "@/lib/env";
import { buildMetadata } from "@/lib/seo";

export const metadata = buildMetadata({
  title: "Privacy Policy",
  description:
    "How Raw Asset collects, uses and protects your personal information, and the rights you have over your data.",
  path: "/privacy",
});

export default function PrivacyPage() {
  return (
    <LegalPage
      title="Privacy Policy"
      updatedAt="December 22, 2026"
      toc="privacy"
      intro={
        <p>
          This policy explains what personal data Raw Asset collects when you browse, create an
          account or buy an asset, how we use it, and the choices you have. It applies to the Raw
          Asset website and all digital products sold through it.
        </p>
      }
      sections={[
        {
          id: "information-we-collect",
          heading: "1. Information we collect",
          body: (
            <>
              <h3>Information you provide</h3>
              <ul>
                <li><strong>Account data:</strong> name, email address, password (stored as a secure hash), profile details and marketing preferences.</li>
                <li><strong>Order data:</strong> the products you purchase, license tier, amounts paid, order identifiers and payment status.</li>
                <li><strong>Support data:</strong> messages you send through the contact form or by email.</li>
                <li><strong>Reviews:</strong> ratings and review text you choose to publish on a product.</li>
              </ul>
              <h3>Information collected automatically</h3>
              <ul>
                <li>Session and security logs, including IP address and user agent, used to secure your account and prevent abuse.</li>
                <li>Download logs recording which file you downloaded, when, and from which IP address. This protects the file and supports licensing enforcement.</li>
                <li>Basic request data such as browser type and pages visited, used for debugging and performance.</li>
              </ul>
            </>
          ),
        },
        {
          id: "how-we-use-it",
          heading: "2. How we use your information",
          body: (
            <ul>
              <li>To create and manage your account, authenticate you and keep sessions secure.</li>
              <li>To process orders, verify payments, grant download access and provide receipts.</li>
              <li>To deliver purchased files, product updates and security notices.</li>
              <li>To respond to support requests and enforce license terms.</li>
              <li>To prevent fraud, rate-limit abuse and comply with legal obligations.</li>
              <li>To send optional product updates if you opted in — you can opt out at any time in Account Settings.</li>
            </ul>
          ),
        },
        {
          id: "cookies",
          heading: "3. Cookies and sessions",
          body: (
            <>
              <p>
                We use a strictly necessary session cookie to keep you signed in. It is HTTP-only,
                Secure in production and scoped to this site. We do not use advertising cookies or
                third-party trackers in Phase 1.
              </p>
              <p>
                You can remove the session cookie at any time by signing out or clearing site data.
                Disabling cookies will prevent you from signing in and purchasing.
              </p>
            </>
          ),
        },
        {
          id: "payments",
          heading: "4. Payments",
          body: (
            <>
              <p>
                Payments are processed by a payment provider. Raw Asset does not store full card
                numbers. We store the transaction reference, amount, currency and status so we can
                verify payment on the server, issue refunds and reconcile orders.
              </p>
              <p>
                Payment providers process data under their own privacy policies. We only share what
                is necessary to complete the transaction.
              </p>
            </>
          ),
        },
        {
          id: "sharing",
          heading: "5. Sharing and disclosure",
          body: (
            <>
              <p>
                We do not sell personal data. We share data only with service providers necessary to
                operate the marketplace: hosting and database infrastructure, email delivery, payment
                processing and file storage. These providers are bound to process data for the
                service provided.
              </p>
              <p>
                We may disclose information if required by law, to respond to lawful requests, to
                protect rights and safety, or in connection with a corporate transaction.
              </p>
            </>
          ),
        },
        {
          id: "retention",
          heading: "6. Data retention",
          body: (
            <p>
              We keep account and order records for as long as your account is active and as
              required for tax, accounting and dispute purposes. Download logs are retained for
              security and license enforcement. If you request account deletion, we remove or
              anonymize personal data within 30 days, except records we must retain by law.
              Purchased files remain downloadable until deletion is processed.
            </p>
          ),
        },
        {
          id: "your-rights",
          heading: "7. Your rights",
          body: (
            <>
              <p>
                Depending on your location, you may have the right to access, correct, export or
                delete your personal data, object to certain processing, and withdraw consent for
                marketing. You can exercise most of these from{" "}
                <Link href="/account/settings">Account Settings</Link>, or by contacting{" "}
                <a href={`mailto:${env.supportEmail}`}>{env.supportEmail}</a>.
              </p>
              <p>
                If you are in the EU or UK, you have the right to lodge a complaint with your local
                supervisory authority.
              </p>
            </>
          ),
        },
        {
          id: "security",
          heading: "8. Security",
          body: (
            <p>
              We use password hashing, HTTP-only session cookies, server-side authorization,
              signed short-lived download URLs, encrypted transport (HTTPS in production) and
              private object storage for paid files. No system is perfectly secure, but we design
              to minimize data and access.
            </p>
          ),
        },
        {
          id: "children",
          heading: "9. Children",
          body: (
            <p>
              Raw Asset is not directed at children under 16 and we do not knowingly collect their
              personal data. If you believe a child has created an account, contact us and we will
              remove it.
            </p>
          ),
        },
        {
          id: "changes",
          heading: "10. Changes",
          body: (
            <p>
              We may update this policy. When we do, the “last updated” date changes and, for
              material changes, we notify affected users by email or in-product notice.
            </p>
          ),
        },
        {
          id: "contact",
          heading: "11. Contact",
          body: (
            <p>
              Questions about this policy or your data: <a href={`mailto:${env.supportEmail}`}>{env.supportEmail}</a>{" "}
              or via our <Link href="/contact">contact form</Link>.
            </p>
          ),
        },
      ]}
    />
  );
}
