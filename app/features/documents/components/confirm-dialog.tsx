import { CircleNotch, WarningCircle } from "@phosphor-icons/react";
import { useEffect, useId, useRef, type ReactNode } from "react";
import { Button } from "~/components/ui";

interface ConfirmDialogProps {
  open: boolean;
  title: string;
  children: ReactNode;
  confirmLabel: string;
  pending?: boolean;
  error?: string | null;
  onConfirm: () => void;
  onClose: () => void;
}

/**
 * Hộp xác nhận dùng `<dialog>` gốc (showModal): tự giữ focus bên trong, Escape để đóng.
 * Đang xử lý (`pending`) thì không cho đóng.
 */
export function ConfirmDialog({
  open,
  title,
  children,
  confirmLabel,
  pending = false,
  error,
  onConfirm,
  onClose,
}: ConfirmDialogProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      onCancel={(e) => {
        e.preventDefault(); // tự quyết định đóng qua onClose
        if (!pending) onClose();
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget && !pending) onClose(); // bấm ra ngoài (vùng backdrop)
      }}
      className="glass m-auto w-[min(26rem,calc(100vw-2rem))] rounded-3xl p-0 text-zinc-900 backdrop:bg-zinc-950/30 backdrop:backdrop-blur-sm dark:text-zinc-100"
    >
      <div className="p-6">
        <div className="flex gap-3">
          <span className="grid size-10 shrink-0 place-items-center rounded-2xl bg-red-500/10 text-red-600 dark:text-red-400">
            <WarningCircle size={22} />
          </span>
          <div className="min-w-0">
            <h2 id={titleId} className="font-semibold">
              {title}
            </h2>
            <div className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">{children}</div>
          </div>
        </div>
        {error && (
          <p role="alert" className="mt-4 rounded-xl bg-red-500/10 px-3 py-2 text-sm text-red-700 dark:text-red-300">
            {error}
          </p>
        )}
        <div className="mt-6 flex justify-end gap-2">
          <Button variant="glass" onClick={onClose} disabled={pending}>
            Hủy
          </Button>
          <Button
            onClick={onConfirm}
            disabled={pending}
            className="bg-red-600 text-white hover:bg-red-700 disabled:bg-red-600/60 disabled:text-white dark:hover:bg-red-500"
          >
            {pending && <CircleNotch size={14} className="animate-spin motion-reduce:animate-none" />}
            {confirmLabel}
          </Button>
        </div>
      </div>
    </dialog>
  );
}
