import type { Metadata } from "next";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { AdminSidebar } from "@/components/admin/AdminSidebar";

export const metadata: Metadata = {
  title: { default: "Admin Control Panel", template: "%s · Admin · Raw Asset" },
  robots: { index: false, follow: false },
};

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const admin = await requireAdmin();
  const newMessagesCount = await db.contactMessage.count({ where: { status: "NEW" } });

  return (
    <div className="min-h-[calc(100dvh-140px)] bg-chalk/50 py-6 sm:py-8">
      <div className="container-page grid gap-6 lg:grid-cols-[260px_1fr] lg:items-start">
        <AdminSidebar
          adminName={admin.name}
          adminEmail={admin.email}
          newMessagesCount={newMessagesCount}
        />
        <div className="min-w-0">{children}</div>
      </div>
    </div>
  );
}
