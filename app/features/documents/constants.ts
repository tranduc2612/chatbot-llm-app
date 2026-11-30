/** Endpoint, nối sau `getApiBaseUrl()` (`.../api/v1`). Backend: `api/route/rag.py`, chỉ ADMIN (403 với user thường). */
export const DOCUMENTS_ENDPOINTS = {
  /** GET ?skip&limit(1–100)&search → DocumentListResponse */
  list: "/rag/documents",
  /** POST multipart (trường `file`) → DocumentIngestResponse (201). 400 sai định dạng, 413 quá lớn, 502 lỗi xử lý. */
  upload: "/rag/documents",
  /** DELETE → 204; 404 nếu không có. */
  detail: (id: string) => `/rag/documents/${encodeURIComponent(id)}`,
} as const;

/** Khớp `SUPPORTED_EXTENSIONS` và `RAG_MAX_UPLOAD_MB` của backend (`services/rag_service.py`, `core/config.py`). */
export const UPLOAD_EXTENSIONS = [".pdf", ".txt", ".md"] as const;
export const UPLOAD_MAX_MB = 10;

export const DOCUMENTS_PAGE_SIZE = 20;
/** Khớp `max_length` của query `search` phía backend. */
export const DOCUMENTS_SEARCH_MAX_LENGTH = 255;
