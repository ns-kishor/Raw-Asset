import { requireUser } from "@/lib/auth";
import { AccountNav } from "@/components/dashboard/AccountNav";
import { InfoFlash } from "@/components/ui/Toast";

export const metadata = {
  title: { default: "Account", template: "%s · Raw Asset" },
  robots: { index: false, follow: false },
};

export default async function AccountLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser("/account");

  return (
    <div className="container-page pt-8 sm:pt-10">
      <header className="border-b border-ink/8 pb-5">
        <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-ink/40">Your account</p>
        <h1 className="mt-1.5 text-2xl font-semibold tracking-[-0.02em] sm:text-3xl">
          Welcome back, {user.name.split(" ")[0]}
        </h1>
        <p className="mt-1 truncate text-sm text-ink/50">{user.email}</p>
        {!user.emailVerifiedAt ? (
          <div className="mt-3 max-w-md">
            <InfoFlash
              tone="error"
              message="Your email isn’t verified yet. Verify it to enable checkout."
            />
          </div>
        ) : null}
      </header>

      <div className="mt-6 grid grid-cols-[minmax(0,1fr)] gap-8 pb-16 lg:grid-cols-[210px_minmax(0,1fr)] lg:gap-10">
        <aside className="min-w-0 lg:sticky lg:top-24 lg:self-start">
          <AccountNav />
        </aside>
        <div className="min-w-0">{children}</div>
      </div>
    </div>
  );
}
