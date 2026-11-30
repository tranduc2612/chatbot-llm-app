/** Một tài liệu đã nạp vào kho RAG (`DocumentInfo` của backend, `schemas/rag.py`). */
export interface DocumentInfo {
  document_id: string;
  filename: string;
  /** Số đoạn (chunk) đã tách để nhúng vector. */
  chunks: number;
  /** Số trang, chỉ có với PDF. */
  pages: number | null;
  /** Id user đã tải lên. */
  uploaded_by: number | null;
  /** ISO datetime; tài liệu nạp trước khi có trường này là null. */
  uploaded_at: string | null;
}

export interface DocumentListResponse {
  total: number;
  items: DocumentInfo[];
}

export interface DocumentListParams {
  /** Trang, bắt đầu từ 1. */
  page: number;
  /** Lọc theo tên file (rỗng = tất cả). */
  search: string;
}

/** Kết quả `POST /rag/documents`. */
export interface DocumentIngestResponse {
  document_id: string;
  filename: string;
  chunks: number;
}

export type UploadStatus = "queued" | "uploading" | "done" | "error";

/** Một file trong hàng đợi tải lên (chỉ ở phía client). */
export interface UploadItem {
  id: string;
  file: File;
  status: UploadStatus;
  /** Có khi `done`. */
  chunks?: number;
  error?: string;
}
