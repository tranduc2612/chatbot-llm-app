import { ArrowLeft, ArrowsClockwise, FolderOpen, MagnifyingGlass, WarningCircle } from "@phosphor-icons/react";
import { Link } from "react-router";
import { AmbientBackdrop } from "~/components/ambient-backdrop";
import { Brand } from "~/components/brand";
import { Button, Input } from "~/components/ui";
import { AUTH_ROUTES } from "~/features/auth";
import { ApiError } from "~/lib/api-client";
import { cn } from "~/lib/cn";
import { DOCUMENTS_SEARCH_MAX_LENGTH } from "../constants";
import { useDocuments } from "../hooks/use-documents";
import { DocumentsTable } from "./documents-table";
import { Pagination } from "./pagination";

function errorMessage(error: Error) {
  if (error instanceof ApiError && error.status === 403) return "Chỉ quản trị viên mới xem được danh sách tài liệu.";
  return error.message || "Không tải được danh sách tài liệu.";
}

/** Trang quản trị: danh sách tài liệu đã nạp vào kho RAG (chỉ admin). */
export function DocumentsPage() {
  const docs = useDocuments();
  const empty = !docs.isPending && !docs.error && docs.items.length === 0;

  return (
    <div className="relative isolate min-h-[100dvh]">
      <AmbientBackdrop intensity="subtle" />

      <header className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <Brand />
        <Link
          to={AUTH_ROUTES.afterAuth}
          className="inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-sm font-medium text-zinc-600 transition hover:bg-white/60 hover:text-zinc-900 dark:text-zinc-300 dark:hover:bg-white/10 dark:hover:text-zinc-100"
        >
          <ArrowLeft size={16} />
          Về trang chat
        </Link>
      </header>

      <main className="mx-auto max-w-6xl px-4 pb-10 sm:px-6">
        <div className="mt-4 mb-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-medium tracking-wide text-accent-700 uppercase dark:text-accent-400">Quản trị</p>
            <h1 className="mt-1 text-2xl font-semibold tracking-tight">Tài liệu</h1>
            <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
              Các tài liệu đã nạp vào kho tri thức mà chatbot dùng để trả lời.
            </p>
          </div>

          <div className="relative w-full sm:w-72">
            <MagnifyingGlass
              size={16}
              aria-hidden
              className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-zinc-500"
            />
            <Input
              type="search"
              appearance="glass"
              aria-label="Tìm theo tên file"
              placeholder="Tìm theo tên file…"
              maxLength={DOCUMENTS_SEARCH_MAX_LENGTH}
              value={docs.searchInput}
              onChange={(e) => docs.setSearchInput(e.target.value)}
              className="pl-10"
            />
          </div>
        </div>

        <section aria-label="Danh sách tài liệu" aria-busy={docs.isFetching} className="glass overflow-hidden rounded-3xl">
          {docs.error && !docs.items.length ? (
            <div role="alert" className="flex flex-col items-center gap-3 px-6 py-16 text-center">
              <WarningCircle size={32} className="text-red-500" />
              <p className="text-sm text-zinc-700 dark:text-zinc-300">{errorMessage(docs.error)}</p>
              <Button variant="glass" size="sm" onClick={() => docs.refetch()}>
                <ArrowsClockwise size={14} />
                Thử lại
              </Button>
            </div>
          ) : empty ? (
            <div className="flex flex-col items-center gap-3 px-6 py-16 text-center">
              <FolderOpen size={32} className="text-zinc-400" />
              <p className="text-sm text-zinc-600 dark:text-zinc-400">
                {docs.search
                  ? `Không có tài liệu nào khớp “${docs.search}”.`
                  : docs.page > 1
                    ? "Trang này không có tài liệu."
                    : "Chưa có tài liệu nào được nạp."}
              </p>
              {docs.page > 1 && !docs.search && (
                <Button variant="glass" size="sm" onClick={() => docs.goToPage(1)}>
                  Về trang đầu
                </Button>
              )}
            </div>
          ) : (
            <>
              <DocumentsTable
                items={docs.items}
                loading={docs.isPending}
                stale={docs.isFetching && !docs.isPending}
                skeletonRows={6}
              />
              <div className={cn("border-t border-zinc-900/5 dark:border-white/5", docs.isPending && "invisible")}>
                <Pagination
                  page={docs.page}
                  pageCount={docs.pageCount}
                  pageSize={docs.pageSize}
                  total={docs.total}
                  onChange={docs.goToPage}
                />
              </div>
            </>
          )}
        </section>
      </main>
    </div>
  );
}
