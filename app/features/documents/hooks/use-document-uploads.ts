import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useCallback, useEffect, useRef, useState } from "react";
import { ApiError } from "~/lib/api-client";
import { createId } from "~/lib/id";
import { UPLOAD_MAX_MB } from "../constants";
import { documentsKeys, uploadDocumentMutationOptions } from "../services/documents-api";
import type { UploadItem } from "../types";
import { validateUploadFile } from "../utils/format";

function uploadErrorMessage(err: unknown) {
  if (err instanceof ApiError && err.status === 413) return `File vượt quá ${UPLOAD_MAX_MB} MB.`;
  return err instanceof Error && err.message ? err.message : "Tải lên thất bại.";
}

/**
 * Hàng đợi tải tài liệu lên. Gửi lần lượt từng file (backend phải tách đoạn + nhúng vector, khá nặng).
 * File sai định dạng / quá lớn bị báo lỗi ngay, không gửi. Mỗi file xong → làm mới danh sách.
 */
export function useDocumentUploads() {
  const queryClient = useQueryClient();
  const { mutateAsync } = useMutation(uploadDocumentMutationOptions());
  const [items, setItems] = useState<UploadItem[]>([]);
  const running = useRef(false);
  /** Tăng sau mỗi file xong để effect chạy lại và lấy file kế tiếp. */
  const [tick, setTick] = useState(0);
  const controller = useRef<AbortController | null>(null);

  const patch = (id: string, changes: Partial<UploadItem>) =>
    setItems((prev) => prev.map((it) => (it.id === id ? { ...it, ...changes } : it)));

  // Rời trang → hủy request đang gửi
  useEffect(() => () => controller.current?.abort(), []);

  const next = items.find((it) => it.status === "queued");

  useEffect(() => {
    if (!next || running.current) return;
    running.current = true;
    const ctrl = new AbortController();
    controller.current = ctrl;
    patch(next.id, { status: "uploading" });

    mutateAsync({ file: next.file, signal: ctrl.signal })
      .then((res) => {
        patch(next.id, { status: "done", chunks: res.chunks });
        return queryClient.invalidateQueries({ queryKey: documentsKeys.all });
      })
      .catch((err) => {
        if (!ctrl.signal.aborted) patch(next.id, { status: "error", error: uploadErrorMessage(err) });
      })
      .finally(() => {
        running.current = false;
        controller.current = null;
        setTick((t) => t + 1);
      });
  }, [next, tick, mutateAsync, queryClient]);

  const add = useCallback((files: Iterable<File>) => {
    const added: UploadItem[] = Array.from(files, (file) => {
      const error = validateUploadFile(file);
      return { id: createId(), file, status: error ? "error" : "queued", error: error ?? undefined };
    });
    if (added.length) setItems((prev) => [...prev, ...added]);
  }, []);

  /** Bỏ một file khỏi danh sách (không hủy được file đang gửi). */
  const dismiss = useCallback(
    (id: string) => setItems((prev) => prev.filter((it) => it.id !== id || it.status === "uploading")),
    [],
  );

  const clearFinished = useCallback(
    () => setItems((prev) => prev.filter((it) => it.status === "queued" || it.status === "uploading")),
    [],
  );

  return {
    items,
    add,
    dismiss,
    clearFinished,
    busy: items.some((it) => it.status === "queued" || it.status === "uploading"),
  };
}
