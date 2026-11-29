import { WarningCircle } from "@phosphor-icons/react";

/** Lỗi chung của cả form (vd. sai thông tin đăng nhập), khác với lỗi từng ô. */
export function FormAlert({ message }: { message?: string }) {
  if (!message) return null;
  return (
    <div
      role="alert"
      className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2.5 text-sm text-red-800 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300"
    >
      <WarningCircle size={18} className="mt-px shrink-0" />
      {message}
    </div>
  );
}
