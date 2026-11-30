import { WarningCircle, X } from "@phosphor-icons/react";
import { cn } from "~/lib/cn";

interface SyncNoticeProps {
  message: string;
  onDismiss: () => void;
  className?: string;
}

/** Thông báo lỗi đồng bộ với server (xóa hội thoại hỏng...), đóng được. */
export function SyncNotice({ message, onDismiss, className }: SyncNoticeProps) {
  return (
    <div
      role="alert"
      className={cn(
        "flex items-start gap-2.5 rounded-2xl border border-amber-200/80 bg-amber-50/85 px-3.5 py-2.5 text-sm text-amber-900 backdrop-blur-md dark:border-amber-500/20 dark:bg-amber-950/50 dark:text-amber-200",
        className,
      )}
    >
      <WarningCircle size={18} className="mt-0.5 shrink-0" />
      <p className="flex-1">{message}</p>
      <button
        type="button"
        onClick={onDismiss}
        aria-label="Đóng thông báo"
        className="-m-1 rounded-lg p-1 transition hover:bg-amber-100 dark:hover:bg-white/10"
      >
        <X size={14} />
      </button>
    </div>
  );
}
