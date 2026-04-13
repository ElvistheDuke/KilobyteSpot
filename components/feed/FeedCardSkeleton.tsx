import { Skeleton } from "@/components/ui/skeleton";

export function FeedCardSkeleton() {
  return (
    <div className="glass-card overflow-hidden">
      <Skeleton className="w-full aspect-[16/9] bg-white/[0.04]" />
      <div className="p-4 flex flex-col gap-3">
        <div className="flex gap-1.5">
          <Skeleton className="h-4 w-16 rounded-full bg-white/[0.04]" />
          <Skeleton className="h-4 w-12 rounded-full bg-white/[0.04]" />
        </div>
        <Skeleton className="h-4 w-full bg-white/[0.04]" />
        <Skeleton className="h-4 w-3/4 bg-white/[0.04]" />
        <Skeleton className="h-3 w-full bg-white/[0.04]" />
        <Skeleton className="h-3 w-2/3 bg-white/[0.04]" />
        <div className="flex justify-between pt-1">
          <Skeleton className="h-3 w-24 bg-white/[0.04]" />
          <Skeleton className="h-3 w-16 bg-white/[0.04]" />
        </div>
      </div>
    </div>
  );
}
