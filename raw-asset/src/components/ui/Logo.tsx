import Link from "next/link";
import { cn } from "@/lib/cn";

export function Logo({ className, compact = false }: { className?: string; compact?: boolean }) {
  return (
    <Link href="/" className={cn("inline-flex items-center gap-2.5", className)} aria-label="Raw Asset — home">
      <span className="relative flex h-8 w-8 items-center justify-center rounded-[10px] bg-ink">
        <span className="absolute h-3.5 w-3.5 rounded-[4px] bg-white/90 sm:h-4 sm:w-4" style={{ clipPath: "polygon(0 0, 100% 0, 0 100%)" }} />
        <span className="absolute bottom-[7px] right-[7px] h-[5px] w-[5px] rounded-full bg-white/70" />
      </span>
      {!compact ? (
        <span className="text-[15px] font-semibold tracking-tight">Raw Asset</span>
      ) : null}
    </Link>
  );
}
