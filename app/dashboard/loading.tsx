import { Skeleton } from "@/components/ui/skeleton";

export default function DashboardLoading() {
  return (
    <div aria-busy="true" aria-label="Loading your links" className="flex flex-col gap-6">
      <Skeleton className="h-16 rounded-lg" />
      <Skeleton className="h-14 w-48" />
      <div className="flex flex-col gap-3">
        <Skeleton className="h-9" />
        <Skeleton className="h-64 rounded-xl" />
      </div>
    </div>
  );
}
