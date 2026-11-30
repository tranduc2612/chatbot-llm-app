import { Skeleton } from "~/components/ui";

/** Giữ chỗ khi đang tải tin nhắn của hội thoại từ server. */
export function MessageListSkeleton() {
  return (
    <div role="status" aria-label="Đang tải tin nhắn" className="min-h-0 flex-1 overflow-hidden">
      <div className="mx-auto flex w-full max-w-3xl flex-col gap-8 px-3 pt-6 sm:px-4 2xl:max-w-4xl">
        <Skeleton className="h-10 w-2/5 self-end rounded-2xl" />
        <div className="space-y-2.5">
          <Skeleton className="h-3.5 w-11/12" />
          <Skeleton className="h-3.5 w-9/12" />
          <Skeleton className="h-3.5 w-7/12" />
        </div>
        <Skeleton className="h-10 w-1/3 self-end rounded-2xl" />
        <div className="space-y-2.5">
          <Skeleton className="h-3.5 w-10/12" />
          <Skeleton className="h-3.5 w-8/12" />
        </div>
      </div>
    </div>
  );
}
