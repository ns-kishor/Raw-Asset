import { redirect } from "next/navigation";
import { AuthShell, AuthFooter } from "@/components/auth/AuthShell";
import { RegisterForm } from "@/components/auth/RegisterForm";
import { getCurrentUser } from "@/lib/auth";
import { safeNextPath } from "@/lib/security";

type SearchParams = Promise<{ next?: string }>;

export const metadata = {
  title: "Create an account",
  description:
    "Create your Raw Asset account to purchase digital assets, build a wishlist and download your files instantly.",
  robots: { index: false, follow: false },
};

export default async function RegisterPage({ searchParams }: { searchParams: SearchParams }) {
  const sp = await searchParams;
  const user = await getCurrentUser();
  if (user) redirect(safeNextPath(sp.next ?? "/account"));

  const next = safeNextPath(sp.next ?? "/account");

  return (
    <AuthShell
      title="Create your account"
      description="Join Raw Asset to purchase, wishlist and download premium digital assets."
      footer={<AuthFooter text="Already have an account?" href="/login" label="Sign in" />}
    >
      <RegisterForm next={next} />
    </AuthShell>
  );
}
