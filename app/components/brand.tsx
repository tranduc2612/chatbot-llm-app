import { Sparkle } from "@phosphor-icons/react";
import { cn } from "~/lib/cn";

/** Logo + tên sản phẩm, dùng ở sidebar và trang đăng nhập. */
export function Brand({ className }: { className?: string }) {
  return (
    <div className={cn("flex items-center gap-2 font-semibold tracking-tight", className)}>
      <span className="grid size-7 place-items-center rounded-lg bg-zinc-900 text-zinc-50 dark:bg-zinc-100 dark:text-zinc-900">
        <Sparkle size={16} weight="fill" />
      </span>
      Lumen Chat
    </div>
  );
}
