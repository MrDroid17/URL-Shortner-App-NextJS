import { Skeleton } from "@/components/ui/skeleton";

export default function LinkDetailsLoading() {
  return (
    <div aria-busy="true" aria-label="Loading link details" className="flex flex-col gap-6">
      <Skeleton className="h-28 w-full max-w-sm" />
      <Skeleton className="h-72 rounded-xl" />
      <Skeleton className="h-52 rounded-xl" />
      <div className="grid gap-4 sm:grid-cols-2">
        <Skeleton className="h-36 rounded-xl" />
        <Skeleton className="h-36 rounded-xl" />
      </div>
    </div>
  );
}
