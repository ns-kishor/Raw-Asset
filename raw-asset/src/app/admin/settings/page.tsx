import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { SettingsForm } from "@/components/admin/SettingsForm";

export default async function AdminSettingsPage() {
  await requireAdmin();

  const rows = await db.siteSetting.findMany();
  const values: Record<string, string> = {};
  for (const row of rows) {
    values[row.key] = row.value;
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-[-0.02em]">Site Settings</h1>
        <p className="mt-1 text-sm text-ink/55">Control global marketplace text, announcement bar and operational details stored live in Supabase.</p>
      </div>
      <SettingsForm values={values} />
    </div>
  );
}
