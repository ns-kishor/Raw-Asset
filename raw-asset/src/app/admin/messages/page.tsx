import { Trash2 } from "lucide-react";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { formatDate } from "@/lib/format";
import { deleteMessageAction, updateMessageStatusAction } from "@/app/actions/admin";

export default async function AdminMessagesPage() {
  await requireAdmin();

  const messages = await db.contactMessage.findMany({ orderBy: { createdAt: "desc" } });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-[-0.02em]">Support Messages ({messages.length})</h1>
        <p className="mt-1 text-sm text-ink/55">Read, triage and archive messages submitted through the Contact page.</p>
      </div>

      <div className="space-y-4">
        {messages.map((msg) => (
          <div key={msg.id} className="rounded-2xl border border-ink/8 bg-white p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-base font-semibold text-ink">{msg.subject}</h3>
                  <span className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${msg.status === "NEW" ? "bg-ink text-white" : "bg-chalk text-ink/65"}`}>
                    {msg.status}
                  </span>
                </div>
                <p className="mt-0.5 text-xs text-ink/50">
                  From {msg.name} ({msg.email}) · {formatDate(msg.createdAt)}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <form action={updateMessageStatusAction} className="inline-flex items-center gap-1">
                  <input type="hidden" name="id" value={msg.id} />
                  <select name="status" defaultValue={msg.status} className="rounded-lg border border-ink/12 bg-white px-2 py-1 text-xs font-medium">
                    {["NEW", "READ", "REPLIED", "ARCHIVED"].map((s) => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                  <button type="submit" className="rounded-lg bg-chalk px-2.5 py-1 text-xs font-medium hover:bg-linen">
                    Update
                  </button>
                </form>
                <form action={deleteMessageAction}>
                  <input type="hidden" name="id" value={msg.id} />
                  <button type="submit" className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[#b42318] hover:bg-[#fdf4f3]">
                    <Trash2 className="h-4 w-4" />
                  </button>
                </form>
              </div>
            </div>
            <p className="mt-3 whitespace-pre-line rounded-xl bg-chalk/55 p-3.5 text-sm leading-relaxed text-ink/80">
              {msg.message}
            </p>
          </div>
        ))}
        {messages.length === 0 ? (
          <div className="rounded-2xl border border-ink/8 bg-white p-10 text-center text-sm text-ink/45">
            No support messages yet.
          </div>
        ) : null}
      </div>
    </div>
  );
}
