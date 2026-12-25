import { Badge } from "@/components/ui/Badge";

const LABELS: Record<string, { label: string; variant: "success" | "neutral" | "dark" | "outline" | "linen" }> = {
  PAID: { label: "Paid", variant: "success" },
  PENDING: { label: "Pending", variant: "neutral" },
  PROCESSING: { label: "Processing", variant: "neutral" },
  FAILED: { label: "Failed", variant: "outline" },
  CANCELLED: { label: "Cancelled", variant: "outline" },
  REFUNDED: { label: "Refunded", variant: "outline" },
};

export function OrderStatusBadge({ status }: { status: string }) {
  const config = LABELS[status] ?? { label: status, variant: "neutral" as const };
  const variant =
    status === "FAILED" || status === "CANCELLED" || status === "REFUNDED"
      ? "outline"
      : config.variant;
  return (
    <Badge variant={variant} className={status === "FAILED" ? "border-[#f0cdc9] text-[#b42318]" : undefined}>
      {config.label}
    </Badge>
  );
}
