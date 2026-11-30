/** Endpoint, nối sau `getApiBaseUrl()` (`.../api/v1`). Backend: `api/route/rag.py`, chỉ ADMIN (403 với user thường). */
export const DOCUMENTS_ENDPOINTS = {
  /** GET ?skip&limit(1–100)&search → DocumentListResponse */
  list: "/rag/documents",
} as const;

export const DOCUMENTS_PAGE_SIZE = 20;
/** Khớp `max_length` của query `search` phía backend. */
export const DOCUMENTS_SEARCH_MAX_LENGTH = 255;
