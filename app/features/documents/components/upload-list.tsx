import { CheckCircle, CircleNotch, Clock, WarningCircle, X } from "@phosphor-icons/react";
import { IconButton } from "~/components/ui";
import { cn } from "~/lib/cn";
import type { UploadItem } from "../types";
import { formatFileSize } from "../utils/format";

interface UploadListProps {
  items: UploadItem[];
  onDismiss: (id: string) => void;
  onClearFinished: () => void;
}

const STATUS_TEXT = {
  queued: "Đang chờ",
  uploading: "Đang tải lên và xử lý…",
} as const;

function StatusIcon({ status }: { status: UploadItem["status"] }) {
  if (status === "uploading")
    return <CircleNotch size={18} className="animate-spin text-accent-600 motion-reduce:animate-none dark:text-accent-400" />;
  if (status === "done") return <CheckCircle size={18} weight="fill" className="text-emerald-600 dark:text-emerald-400" />;
  if (status === "error") return <WarningCircle size={18} weight="fill" className="text-red-600 dark:text-red-400" />;
  return <Clock size={18} className="text-zinc-400" />;
}

/** Tiến trình tải lên của từng file. */
export function UploadList({ items, onDismiss, onClearFinished }: UploadListProps) {
  if (!items.length) return null;
  const hasFinished = items.some((it) => it.status === "done" || it.status === "error");

  return (
    <section aria-label="Tiến trình tải lên" className="glass mb-4 rounded-3xl p-2">
      <div className="flex items-center justify-between px-3 pt-1.5 pb-1">
        <h2 className="text-xs font-medium tracking-wide text-zinc-500 uppercase dark:text-zinc-400">Tải lên</h2>
        {hasFinished && (
          <button
            type="button"
            onClick={onClearFinished}
            className="rounded-lg px-2 py-1 text-xs font-medium text-zinc-600 transition hover:bg-white/60 dark:text-zinc-300 dark:hover:bg-white/10"
          >
            Ẩn mục đã xong
          </button>
        )}
      </div>
      <ul aria-live="polite" className="divide-y divide-zinc-900/5 dark:divide-white/5">
        {items.map((it) => (
          <li key={it.id} className="flex items-center gap-3 px-3 py-2.5 text-sm">
            <StatusIcon status={it.status} />
            <div className="min-w-0 flex-1">
              <p className="truncate font-medium" title={it.file.name}>
                {it.file.name}
              </p>
              <p
                className={cn(
                  "text-xs text-zinc-500",
                  it.status === "error" && "text-red-600 dark:text-red-400",
                )}
              >
                {formatFileSize(it.file.size)} ·{" "}
                {it.status === "done"
                  ? `Đã nạp ${it.chunks ?? 0} đoạn`
                  : it.status === "error"
                    ? it.error
                    : STATUS_TEXT[it.status]}
              </p>
            </div>
            {it.status !== "uploading" && (
              <IconButton label={`Ẩn ${it.file.name}`} size="sm" onClick={() => onDismiss(it.id)} className="text-zinc-500">
                <X size={14} />
              </IconButton>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}
