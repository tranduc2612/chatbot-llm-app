import { FileText, Trash } from "@phosphor-icons/react";
import { IconButton, Skeleton } from "~/components/ui";
import { cn } from "~/lib/cn";
import type { DocumentInfo } from "../types";
import { fileExtension, formatUploadedAt } from "../utils/format";

interface DocumentsTableProps {
  items: DocumentInfo[];
  loading: boolean;
  /** Đang tải trang mới (vẫn hiện dữ liệu cũ) → làm mờ bảng. */
  stale: boolean;
  skeletonRows: number;
  onDelete: (doc: DocumentInfo) => void;
}

const th = "px-4 py-3 text-left text-xs font-medium tracking-wide text-zinc-500 uppercase dark:text-zinc-400";
const td = "px-4 py-3 align-middle";

export function DocumentsTable({ items, loading, stale, skeletonRows, onDelete }: DocumentsTableProps) {
  return (
    <div className="scroll-thin overflow-x-auto">
      <table className={cn("w-full min-w-[700px] text-sm transition-opacity", stale && "opacity-60")}>
        <thead className="border-b border-zinc-900/5 dark:border-white/5">
          <tr>
            <th scope="col" className={th}>Tên file</th>
            <th scope="col" className={cn(th, "text-right")}>Số trang</th>
            <th scope="col" className={cn(th, "text-right")}>Số đoạn</th>
            <th scope="col" className={th}>Người tải lên</th>
            <th scope="col" className={th}>Ngày tải lên</th>
            <th scope="col" className={cn(th, "w-14")}>
              <span className="sr-only">Thao tác</span>
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-zinc-900/5 dark:divide-white/5">
          {loading
            ? Array.from({ length: skeletonRows }, (_, i) => (
                <tr key={i}>
                  <td className={td}>
                    <div className="flex items-center gap-3">
                      <Skeleton className="size-9 rounded-xl" />
                      <Skeleton className="h-4 w-48" />
                    </div>
                  </td>
                  <td className={td}><Skeleton className="ml-auto h-4 w-8" /></td>
                  <td className={td}><Skeleton className="ml-auto h-4 w-8" /></td>
                  <td className={td}><Skeleton className="h-4 w-12" /></td>
                  <td className={td}><Skeleton className="h-4 w-32" /></td>
                  <td className={td} />
                </tr>
              ))
            : items.map((doc) => (
                <tr key={doc.document_id} className="transition hover:bg-white/40 dark:hover:bg-white/[0.03]">
                  <td className={td}>
                    <div className="flex min-w-0 items-center gap-3">
                      <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-accent-50 text-accent-700 dark:bg-accent-500/10 dark:text-accent-200">
                        <FileText size={18} />
                      </span>
                      <div className="min-w-0">
                        <p className="max-w-[28rem] truncate font-medium" title={doc.filename}>
                          {doc.filename}
                        </p>
                        <p className="font-mono text-[11px] text-zinc-500">
                          {fileExtension(doc.filename)} · {doc.document_id.slice(0, 8)}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className={cn(td, "text-right tabular-nums")}>{doc.pages ?? "—"}</td>
                  <td className={cn(td, "text-right tabular-nums")}>{doc.chunks}</td>
                  <td className={cn(td, "text-zinc-600 dark:text-zinc-300")}>
                    {doc.uploaded_by != null ? `#${doc.uploaded_by}` : "—"}
                  </td>
                  <td className={cn(td, "whitespace-nowrap text-zinc-600 dark:text-zinc-300")}>
                    {formatUploadedAt(doc.uploaded_at)}
                  </td>
                  <td className={cn(td, "py-2 text-right")}>
                    <IconButton
                      label={`Xóa ${doc.filename}`}
                      title="Xóa tài liệu"
                      size="sm"
                      onClick={() => onDelete(doc)}
                      className="text-zinc-500 hover:bg-red-500/10 hover:text-red-600 dark:hover:bg-red-500/15 dark:hover:text-red-400"
                    >
                      <Trash size={16} />
                    </IconButton>
                  </td>
                </tr>
              ))}
        </tbody>
      </table>
    </div>
  );
}
