import { CircleNotch } from "@phosphor-icons/react";
import { cn } from "~/lib/cn";
import { AmbientBackdrop } from "./ambient-backdrop";

interface PageLoaderProps {
  intensity?: "vivid" | "subtle";
  className?: string;
}

/** Màn hình chờ toàn trang (vd. HydrateFallback trong lúc route guard kiểm tra phiên). */
export function PageLoader({ intensity = "subtle", className }: PageLoaderProps) {
  return (
    <div className={cn("relative isolate grid h-[100dvh] place-items-center overflow-hidden", className)}>
      <AmbientBackdrop intensity={intensity} />
      <CircleNotch
        size={24}
        role="status"
        aria-label="Đang tải"
        className="animate-spin text-accent-600 motion-reduce:animate-none dark:text-accent-400"
      />
    </div>
  );
}
