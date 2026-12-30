import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { formatDate } from "@/lib/format";
import {
  clearUserDeletionAction,
  updateUserRoleAction,
  verifyUserEmailAction,
} from "@/app/actions/admin";

export default async function AdminUsersPage() {
  const currentAdmin = await requireAdmin();

  const users = await db.user.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      _count: { select: { orders: true, reviews: true } },
    },
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-[-0.02em]">Users & Roles ({users.length})</h1>
        <p className="mt-1 text-sm text-ink/55">Manage customer accounts, verification status and administrator privileges.</p>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-ink/8 bg-white">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-ink/8 bg-chalk/60 text-[11px] uppercase tracking-wider text-ink/50">
            <tr>
              <th className="px-4 py-3">User</th>
              <th className="px-4 py-3">Activity</th>
              <th className="px-4 py-3">Verified</th>
              <th className="px-4 py-3">Role</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-ink/6">
            {users.map((u) => (
              <tr key={u.id} className="hover:bg-chalk/30">
                <td className="px-4 py-3">
                  <p className="font-medium text-ink">
                    {u.name} {u.id === currentAdmin.id ? <span className="text-[11px] text-ink/45">(you)</span> : null}
                  </p>
                  <p className="text-xs text-ink/50">{u.email} · joined {formatDate(u.createdAt)}</p>
                  {u.deletionRequestedAt ? (
                    <span className="mt-1 inline-flex rounded-full bg-[#fdf4f3] px-2 py-0.5 text-[10px] font-semibold text-[#b42318]">
                      Deletion requested
                    </span>
                  ) : null}
                </td>
                <td className="px-4 py-3 text-xs text-ink/65">
                  {u._count.orders} orders · {u._count.reviews} reviews
                </td>
                <td className="px-4 py-3">
                  {u.emailVerifiedAt ? (
                    <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700">
                      Verified
                    </span>
                  ) : (
                    <form action={verifyUserEmailAction}>
                      <input type="hidden" name="id" value={u.id} />
                      <button type="submit" className="rounded-lg border border-ink/15 bg-white px-2.5 py-1 text-[11px] font-medium text-ink hover:bg-chalk">
                        Verify Now
                      </button>
                    </form>
                  )}
                </td>
                <td className="px-4 py-3">
                  <form action={updateUserRoleAction} className="inline-flex items-center gap-1.5">
                    <input type="hidden" name="id" value={u.id} />
                    <select
                      name="role"
                      defaultValue={u.role}
                      disabled={u.id === currentAdmin.id}
                      className="rounded-lg border border-ink/12 bg-white px-2 py-1 text-xs font-semibold disabled:opacity-50"
                    >
                      <option value="USER">USER</option>
                      <option value="ADMIN">ADMIN</option>
                    </select>
                    {u.id !== currentAdmin.id ? (
                      <button type="submit" className="rounded-lg bg-chalk px-2 py-1 text-[11px] font-medium hover:bg-linen">
                        Set
                      </button>
                    ) : null}
                  </form>
                </td>
                <td className="px-4 py-3 text-right">
                  {u.deletionRequestedAt ? (
                    <form action={clearUserDeletionAction}>
                      <input type="hidden" name="id" value={u.id} />
                      <button type="submit" className="rounded-lg border border-ink/12 bg-white px-2.5 py-1 text-xs font-medium hover:bg-chalk">
                        Cancel Deletion
                      </button>
                    </form>
                  ) : (
                    <span className="text-xs text-ink/35">—</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
