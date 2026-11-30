import { CaretLeft, CaretRight } from "@phosphor-icons/react";
import { IconButton } from "~/components/ui";

interface PaginationProps {
  page: number;
  pageCount: number;
  pageSize: number;
  total: number;
  onChange: (page: number) => void;
}

export function Pagination({ page, pageCount, pageSize, total, onChange }: PaginationProps) {
  const from = total === 0 ? 0 : (page - 1) * pageSize + 1;
  const to = Math.min(page * pageSize, total);

  return (
    <div className="flex items-center justify-between gap-3 px-4 py-3 text-sm text-zinc-600 dark:text-zinc-400">
      <p className="tabular-nums">
        {from}–{to} / {total} tài liệu
      </p>
      <div className="flex items-center gap-1">
        <IconButton label="Trang trước" size="sm" disabled={page <= 1} onClick={() => onChange(page - 1)}>
          <CaretLeft size={16} />
        </IconButton>
        <span className="min-w-16 text-center tabular-nums" aria-live="polite">
          {page} / {pageCount}
        </span>
        <IconButton label="Trang sau" size="sm" disabled={page >= pageCount} onClick={() => onChange(page + 1)}>
          <CaretRight size={16} />
        </IconButton>
      </div>
    </div>
  );
}
