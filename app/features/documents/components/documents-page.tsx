import {
  ArrowLeft,
  ArrowsClockwise,
  FolderOpen,
  MagnifyingGlass,
  UploadSimple,
  WarningCircle,
} from "@phosphor-icons/react";
import { useRef, useState } from "react";
import { Link } from "react-router";
import { AmbientBackdrop } from "~/components/ambient-backdrop";
import { Brand } from "~/components/brand";
import { Button, Input } from "~/components/ui";
import { AUTH_ROUTES } from "~/features/auth";
import { ApiError } from "~/lib/api-client";
import { cn } from "~/lib/cn";
import { DOCUMENTS_SEARCH_MAX_LENGTH, UPLOAD_EXTENSIONS, UPLOAD_MAX_MB } from "../constants";
import { useDeleteDocument } from "../hooks/use-delete-document";
import { useDocumentUploads } from "../hooks/use-document-uploads";
import { useDocuments } from "../hooks/use-documents";
import type { DocumentInfo } from "../types";
import { ConfirmDialog } from "./confirm-dialog";
import { DocumentsTable } from "./documents-table";
import { Pagination } from "./pagination";
import { UploadDropzone } from "./upload-dropzone";
import { UploadList } from "./upload-list";

function errorMessage(error: Error) {
  if (error instanceof ApiError && error.status === 403) return "Chỉ quản trị viên mới xem được danh sách tài liệu.";
  return error.message || "Không tải được danh sách tài liệu.";
}

/** Trang quản trị: danh sách tài liệu đã nạp vào kho RAG (chỉ admin). */
export function DocumentsPage() {
  const docs = useDocuments();
  const uploads = useDocumentUploads();
  const remove = useDeleteDocument();
  const [toDelete, setToDelete] = useState<DocumentInfo | null>(null);
  const fileInput = useRef<HTMLInputElement>(null);
  const empty = !docs.isPending && !docs.error && docs.items.length === 0;

  const openDelete = (doc: DocumentInfo) => {
    remove.reset();
    setToDelete(doc);
  };

  const confirmDelete = () => {
    if (!toDelete) return;
    const lastOnPage = docs.items.length === 1 && docs.page > 1;
    remove.mutate(toDelete.document_id, {
      onSuccess: () => {
        setToDelete(null);
        if (lastOnPage) docs.goToPage(docs.page - 1); // xóa dòng cuối của trang → lùi một trang
      },
    });
  };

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

          <div className="flex w-full items-center gap-2 sm:w-auto">
            <div className="relative min-w-0 flex-1 sm:w-72 sm:flex-none">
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
            <input
              ref={fileInput}
              type="file"
              multiple
              hidden
              accept={UPLOAD_EXTENSIONS.join(",")}
              onChange={(e) => {
                if (e.target.files?.length) uploads.add(e.target.files);
                e.target.value = ""; // chọn lại đúng file đó vẫn bắt được onChange
              }}
            />
            <Button
              variant="primary"
              onClick={() => fileInput.current?.click()}
              title={`${UPLOAD_EXTENSIONS.join(", ")} · tối đa ${UPLOAD_MAX_MB} MB`}
              className="h-11 shrink-0 px-4"
            >
              <UploadSimple size={16} />
              Tải lên
            </Button>
          </div>
        </div>

        <UploadList items={uploads.items} onDismiss={uploads.dismiss} onClearFinished={uploads.clearFinished} />

        <UploadDropzone onFiles={uploads.add}>
          <section
            aria-label="Danh sách tài liệu"
            aria-busy={docs.isFetching}
            className="glass overflow-hidden rounded-3xl"
          >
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
                {docs.page > 1 && !docs.search ? (
                  <Button variant="glass" size="sm" onClick={() => docs.goToPage(1)}>
                    Về trang đầu
                  </Button>
                ) : (
                  !docs.search && (
                    <p className="text-xs text-zinc-500">
                      Bấm “Tải lên” hoặc kéo thả file {UPLOAD_EXTENSIONS.join(", ")} (tối đa {UPLOAD_MAX_MB} MB) vào đây.
                    </p>
                  )
                )}
              </div>
            ) : (
              <>
                <DocumentsTable
                  items={docs.items}
                  loading={docs.isPending}
                  stale={docs.isFetching && !docs.isPending}
                  skeletonRows={6}
                  onDelete={openDelete}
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
        </UploadDropzone>
      </main>

      <ConfirmDialog
        open={toDelete !== null}
        title="Xóa tài liệu?"
        confirmLabel="Xóa"
        pending={remove.isPending}
        error={remove.error?.message}
        onConfirm={confirmDelete}
        onClose={() => setToDelete(null)}
      >
        <p>
          <span className="font-medium break-all text-zinc-900 dark:text-zinc-100">{toDelete?.filename}</span> và toàn
          bộ {toDelete?.chunks ?? 0} đoạn đã nhúng sẽ bị gỡ khỏi kho tri thức. Chatbot sẽ không dùng tài liệu này để trả
          lời nữa. Không thể hoàn tác.
        </p>
      </ConfirmDialog>
    </div>
  );
}
