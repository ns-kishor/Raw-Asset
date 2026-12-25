"use client";

import { useTransition } from "react";
import { Download } from "lucide-react";
import { requestDownloadAction } from "@/app/actions/downloads";
import { useToast } from "@/components/ui/Toast";
import { cn } from "@/lib/cn";

export function DownloadButton({
  fileId,
  orderId,
  label = "Download",
  size = "md",
  variant = "primary",
  className,
}: {
  fileId: string;
  orderId?: string;
  label?: string;
  size?: "sm" | "md";
  variant?: "primary" | "secondary" | "outline";
  className?: string;
}) {
  const [pending, startTransition] = useTransition();
  const toast = useToast();

  const base = cn(
    "inline-flex items-center justify-center gap-2 rounded-xl font-medium transition-[background-color,color,border-color,transform] duration-200 active:scale-[0.985] disabled:pointer-events-none disabled:opacity-50",
    size === "sm" ? "h-10 px-3.5 text-[13px]" : "h-11 px-5 text-sm",
    variant === "primary" && "bg-ink text-white hover:bg-ink/88",
    variant === "secondary" && "bg-linen text-ink hover:bg-[#eae3d5]",
    variant === "outline" && "border border-ink/15 bg-white text-ink hover:border-ink/30 hover:bg-chalk",
    className,
  );

  return (
    <button
      type="button"
      className={base}
      disabled={pending}
      onClick={() =>
        startTransition(async () => {
          const result = await requestDownloadAction(fileId, orderId);
          if (result.url) {
            window.location.assign(result.url);
          } else {
            toast.push({ title: "Download unavailable", description: result.error, variant: "error" });
          }
        })
      }
    >
      <Download className="h-4 w-4" />
      {pending ? "Preparing…" : label}
    </button>
  );
}
