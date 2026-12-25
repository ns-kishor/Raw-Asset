import { GridSkeleton } from "@/components/ui/Skeleton";

export default function Loading() {
  return (
    <div className="container-page pt-6 sm:pt-8">
      <div className="skeleton h-3.5 w-40" />
      <div className="mt-5 space-y-3">
        <div className="skeleton h-9 w-2/3 max-w-md" />
        <div className="skeleton h-4 w-1/2 max-w-sm" />
      </div>
      <div className="mt-8">
        <GridSkeleton count={8} />
      </div>
    </div>
  );
}
