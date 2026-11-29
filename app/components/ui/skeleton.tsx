import type { ComponentProps } from "react";
import { cn } from "~/lib/cn";

/** Khối giữ chỗ có hiệu ứng shimmer (định nghĩa `.skeleton` trong app.css). */
export function Skeleton({ className, ...props }: ComponentProps<"div">) {
  return <div aria-hidden className={cn("skeleton rounded-md", className)} {...props} />;
}
