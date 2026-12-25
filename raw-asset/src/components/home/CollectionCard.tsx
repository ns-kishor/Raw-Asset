import Link from "next/link";
import { ArrowRight } from "lucide-react";

export function CollectionCard({
  slug,
  name,
  description,
  coverUrl,
  count,
}: {
  slug: string;
  name: string;
  description: string;
  coverUrl: string;
  count: number;
}) {
  return (
    <Link
      href={`/collections/${slug}`}
      className="group flex flex-col overflow-hidden rounded-2xl border border-ink/8 bg-white transition-[transform,box-shadow] duration-200 hover:-translate-y-0.5 hover:shadow-[0_24px_50px_-28px_rgba(10,10,10,0.25)]"
    >
      <div className="overflow-hidden bg-linen">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={coverUrl}
          alt={`${name} collection cover`}
          width={1200}
          height={675}
          loading="lazy"
          className="aspect-[16/9] w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
        />
      </div>
      <div className="flex flex-1 flex-col p-4">
        <h3 className="text-[15px] font-medium tracking-tight">{name}</h3>
        <p className="mt-1 line-clamp-2 text-[13px] leading-relaxed text-ink/55">{description}</p>
        <span className="mt-3 inline-flex items-center gap-1.5 text-xs font-medium text-ink/60">
          {count} assets
          <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
        </span>
      </div>
    </Link>
  );
}
