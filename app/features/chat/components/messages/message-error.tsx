import { WarningCircle } from "@phosphor-icons/react";

interface MessageErrorProps {
  message?: string;
  onRetry: () => void;
}

export function MessageError({ message = "Đã có lỗi xảy ra.", onRetry }: MessageErrorProps) {
  return (
    <div
      role="alert"
      className="mt-1 flex items-start gap-2.5 rounded-2xl border border-red-200/80 bg-red-50/80 px-4 py-3 text-sm text-red-800 backdrop-blur-md dark:border-red-500/20 dark:bg-red-950/40 dark:text-red-300"
    >
      <WarningCircle size={18} className="mt-0.5 shrink-0" />
      <p className="flex-1">
        {message}
        <button type="button" onClick={onRetry} className="ml-2 font-medium underline underline-offset-2">
          Thử lại
        </button>
      </p>
    </div>
  );
}
