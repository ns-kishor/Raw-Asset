import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { logoutAction } from "@/app/actions/auth";
import { ProfileForm } from "@/components/dashboard/ProfileForm";
import { EmailChangeCard } from "@/components/dashboard/EmailChangeCard";
import { PasswordForm } from "@/components/dashboard/PasswordForm";
import { DangerZoneForm } from "@/components/dashboard/DangerZoneForm";
import { Button } from "@/components/ui/Button";
import { formatDate } from "@/lib/format";

export const metadata = { title: "Account settings" };

export default async function SettingsPage() {
  const user = await requireUser("/account/settings");
  const fresh = await db.user.findUnique({
    where: { id: user.id },
    include: { profile: true },
  });

  if (!fresh) throw new Error("Account not found");

  return (
    <div className="max-w-2xl space-y-6">
      <div className="border-b border-ink/8 pb-4">
        <h2 className="text-lg font-semibold tracking-tight">Account settings</h2>
        <p className="mt-0.5 text-sm text-ink/55">Manage your profile, email and security.</p>
      </div>

      <section className="rounded-2xl border border-ink/8 bg-white p-5 sm:p-6">
        <h3 className="text-sm font-semibold">Profile</h3>
        <p className="mb-4 mt-0.5 text-xs text-ink/50">
          This information appears on your account and on reviews you publish.
        </p>
        <ProfileForm
          name={fresh.name}
          company={fresh.profile?.company ?? null}
          jobTitle={fresh.profile?.jobTitle ?? null}
          bio={fresh.profile?.bio ?? null}
          website={fresh.profile?.website ?? null}
          marketingOptIn={fresh.profile?.marketingOptIn ?? false}
        />
      </section>

      <section className="rounded-2xl border border-ink/8 bg-white p-5 sm:p-6">
        <EmailChangeCard currentEmail={fresh.email} pendingEmail={fresh.pendingEmail} />
      </section>

      <section className="rounded-2xl border border-ink/8 bg-white p-5 sm:p-6">
        <h3 className="text-sm font-semibold">Password</h3>
        <p className="mb-4 mt-0.5 text-xs text-ink/50">
          Use a strong, unique password. Changing it signs out all devices.
        </p>
        <PasswordForm />
      </section>

      <section className="rounded-2xl border border-ink/8 bg-white p-5 sm:p-6">
        <h3 className="text-sm font-semibold">Session</h3>
        <p className="mb-4 mt-0.5 text-xs text-ink/50">
          Signed in as {fresh.email}. Account created {formatDate(fresh.createdAt)}.
        </p>
        <div className="flex flex-wrap items-center gap-3">
          <form action={logoutAction}>
            <Button type="submit" variant="secondary">
              Sign out of this device
            </Button>
          </form>
          <p className="text-[11px] text-ink/45">
            To sign out everywhere, change your password above.
          </p>
        </div>
      </section>

      <section className="rounded-2xl border border-[#f0cdc9] bg-white p-5 sm:p-6">
        <h3 className="flex items-center gap-2 text-sm font-semibold text-[#8a2f23]">
          Danger zone
        </h3>
        <p className="mb-4 mt-0.5 text-xs text-ink/50">
          Account deletion is processed by our team within 30 days.
        </p>
        <DangerZoneForm />
      </section>
    </div>
  );
}
