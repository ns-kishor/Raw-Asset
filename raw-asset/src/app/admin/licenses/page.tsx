import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { LicenseEditorCard } from "@/components/admin/LicenseForm";

export default async function AdminLicensesPage() {
  await requireAdmin();

  const licenses = await db.license.findMany({ orderBy: { displayOrder: "asc" } });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-[-0.02em]">Licenses</h1>
        <p className="mt-1 text-sm text-ink/55">Edit license names, rights and terms shown across product pages and checkout.</p>
      </div>
      <div className="space-y-4">
        {licenses.map((license) => (
          <LicenseEditorCard key={license.id} license={license} />
        ))}
      </div>
    </div>
  );
}
