import { Skeleton } from "~/components/ui";

/** Hiển thị trong lúc chờ token đầu tiên. */
export function ThinkingSkeleton() {
  return (
    <div role="status" aria-label="Đang suy nghĩ" className="space-y-2.5 pt-1.5">
      <Skeleton className="h-3.5 w-11/12" />
      <Skeleton className="h-3.5 w-9/12" />
      <Skeleton className="h-3.5 w-6/12" />
    </div>
  );
}
