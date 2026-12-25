import { Download, FolderOpen, Info } from "lucide-react";
import { requireUser } from "@/lib/auth";
import { getDownloadableProducts } from "@/lib/downloads";
import { getDownloadHistory } from "@/lib/library";
import { DownloadButton } from "@/components/dashboard/DownloadButton";
import { EmptyState } from "@/components/ui/EmptyState";
import { InfoFlash } from "@/components/ui/Toast";
import { formatDate, formatBytes } from "@/lib/format";

export const metadata = { title: "Downloads" };

type SearchParams = Promise<{ error?: string }>;

const ERROR_MESSAGES: Record<string, string> = {
  expired: "That download link expired. Generate a new one below.",
  limit: "You’ve reached the temporary download limit. Try again in a minute.",
  missing: "The file could not be found. Contact support if the problem continues.",
  unauthorized: "You don’t have access to that file.",
};

export default async function DownloadsPage({ searchParams }: { searchParams: SearchParams }) {
  const sp = await searchParams;
  const user = await requireUser("/account/downloads");
  const [products, history] = await Promise.all([
    getDownloadableProducts(user.id),
    getDownloadHistory(user.id, 6),
  ]);

  return (
    <div>
      <div className="border-b border-ink/8 pb-4">
        <h2 className="text-lg font-semibold tracking-tight">Download library</h2>
        <p className="mt-0.5 text-sm text-ink/55">
          Every asset you own, with the latest version. Download as often as you need.
        </p>
      </div>

      {sp.error ? <div className="mt-4"><InfoFlash tone="error" message={ERROR_MESSAGES[sp.error] ?? "Download failed."} /></div> : null}

      {products.length === 0 ? (
        <div className="mt-6">
          <EmptyState
            icon={FolderOpen}
            title="Your library is empty"
            description="Buy your first asset and it will appear here, ready to download instantly."
            action={{ label: "Explore assets", href: "/explore" }}
          />
        </div>
      ) : (
        <div className="mt-5 grid gap-4 lg:grid-cols-2">
          {products.map((product) => (
            <article key={product.productId} className="overflow-hidden rounded-2xl border border-ink/8 bg-white">
              <div className="flex gap-3.5 p-4">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={product.image}
                  alt={product.name}
                  width={120}
                  height={90}
                  loading="lazy"
                  className="h-14 w-[64px] shrink-0 rounded-xl border border-ink/8 object-cover sm:h-20 sm:w-[86px]"
                />
                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="line-clamp-1 text-[14px] font-medium">{product.name}</h3>
                    <span className="shrink-0 text-[10.5px] font-semibold uppercase tracking-[0.1em] text-ink/35">
                      v{product.versionLabel}
                    </span>
                  </div>
                  <p className="mt-0.5 text-[11px] text-ink/45">
                    Purchased {formatDate(product.purchasedAt)} · {product.orderNumber}
                  </p>
                  {product.statusNote ? (
                    <p className="mt-1 flex items-center gap-1 text-[11px] text-[#8a6a1f]">
                      <Info className="h-3 w-3" /> {product.statusNote}
                    </p>
                  ) : null}
                </div>
              </div>

              <div className="border-t border-ink/6 bg-chalk/50 p-3.5">
                {product.files.length === 0 ? (
                  <p className="text-xs text-ink/45">No files are available yet.</p>
                ) : (
                  <ul className="space-y-2">
                    {product.files.map((file) => (
                      <li key={file.id} className="flex flex-wrap items-center gap-2.5">
                        <Download className="h-3.5 w-3.5 shrink-0 text-ink/35" />
                        <span className="min-w-0 flex-1 truncate text-[12px] text-ink/65">
                          {file.fileName}
                        </span>
                        <span className="text-[10.5px] text-ink/40">{formatBytes(file.sizeBytes)}</span>
                        <DownloadButton
                          fileId={file.id}
                          orderId={product.orderId}
                          size="sm"
                          label="Download"
                          className="h-8 px-3 text-[12px]"
                        />
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </article>
          ))}
        </div>
      )}

      {history.length > 0 ? (
        <section className="mt-10" aria-labelledby="download-history">
          <h3 id="download-history" className="text-sm font-semibold tracking-tight">
            Recent download activity
          </h3>
          <ul className="mt-3 divide-y divide-ink/6 rounded-2xl border border-ink/8 bg-white px-4">
            {history.map((entry) => (
              <li key={entry.id} className="flex flex-wrap items-center justify-between gap-2 py-2.5 text-[12.5px]">
                <span className="truncate text-ink/70">{entry.product.name}</span>
                <span className="text-[11px] text-ink/40">{formatDate(entry.downloadedAt)}</span>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </div>
  );
}
