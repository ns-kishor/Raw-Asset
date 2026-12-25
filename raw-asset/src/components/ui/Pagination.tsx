import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";

type PaginationProps = {
  page: number;
  pages: number;
  basePath: string;
  query?: Record<string, string | undefined>;
  className?: string;
};

function buildHref(basePath: string, page: number, query?: Record<string, string | undefined>) {
  const params = new URLSearchParams();
  Object.entries(query ?? {}).forEach(([key, value]) => {
    if (value !== undefined && value !== "") params.set(key, value);
  });
  if (page > 1) params.set("page", String(page));
  const search = params.toString();
  return `${basePath}${search ? `?${search}` : ""}`;
}

function pageList(page: number, pages: number): (number | "…")[] {
  if (pages <= 7) return Array.from({ length: pages }, (_, index) => index + 1);
  const items: (number | "…")[] = [1];
  if (page > 3) items.push("…");
  for (let value = Math.max(2, page - 1); value <= Math.min(pages - 1, page + 1); value += 1) {
    items.push(value);
  }
  if (page < pages - 2) items.push("…");
  items.push(pages);
  return items;
}

export function Pagination({ page, pages, basePath, query, className }: PaginationProps) {
  if (pages <= 1) return null;
  const numbers = pageList(page, pages);
  return (
    <nav aria-label="Pagination" className={className}>
      <div className="flex items-center justify-center gap-1">
        {page > 1 ? (
          <Link
            href={buildHref(basePath, page - 1, query)}
            className="flex h-9 w-9 items-center justify-center rounded-lg text-ink/60 transition-colors hover:bg-chalk hover:text-ink"
            aria-label="Previous page"
          >
            <ChevronLeft className="h-4 w-4" />
          </Link>
        ) : (
          <span className="flex h-9 w-9 items-center justify-center rounded-lg text-ink/25" aria-hidden>
            <ChevronLeft className="h-4 w-4" />
          </span>
        )}
        {numbers.map((value, index) =>
          value === "…" ? (
            <span key={`gap-${index}`} className="px-1 text-ink/35" aria-hidden>
              …
            </span>
          ) : (
            <Link
              key={value}
              href={buildHref(basePath, value, query)}
              aria-current={value === page ? "page" : undefined}
              className={
                value === page
                  ? "flex h-9 min-w-9 items-center justify-center rounded-lg bg-ink px-2.5 text-[13px] font-medium text-white"
                  : "flex h-9 min-w-9 items-center justify-center rounded-lg px-2.5 text-[13px] text-ink/60 transition-colors hover:bg-chalk hover:text-ink"
              }
            >
              {value}
            </Link>
          ),
        )}
        {page < pages ? (
          <Link
            href={buildHref(basePath, page + 1, query)}
            className="flex h-9 w-9 items-center justify-center rounded-lg text-ink/60 transition-colors hover:bg-chalk hover:text-ink"
            aria-label="Next page"
          >
            <ChevronRight className="h-4 w-4" />
          </Link>
        ) : (
          <span className="flex h-9 w-9 items-center justify-center rounded-lg text-ink/25" aria-hidden>
            <ChevronRight className="h-4 w-4" />
          </span>
        )}
      </div>
    </nav>
  );
}
