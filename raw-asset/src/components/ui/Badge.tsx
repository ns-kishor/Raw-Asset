import { cn } from "@/lib/cn";

type Variant = "neutral" | "linen" | "dark" | "outline" | "success";

const variants: Record<Variant, string> = {
  neutral: "bg-chalk text-ink/70 border border-ink/8",
  linen: "bg-linen text-ink",
  dark: "bg-ink text-white",
  outline: "border border-ink/20 text-ink/70",
  success: "bg-[#e7f4ec] text-[#1c6b3c]",
};

export function Badge({
  variant = "neutral",
  className,
  children,
}: {
  variant?: Variant;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-medium tracking-wide",
        variants[variant],
        className,
      )}
    >
      {children}
    </span>
  );
}
