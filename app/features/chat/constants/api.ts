/** Đường dẫn endpoint, nối sau `getApiBaseUrl()` (`.../api/v1`). */
export const CHAT_ENDPOINTS = {
  /** POST { question } → AskResponse. Backend: `api/route/rag.py`, router prefix `/rag`. */
  ask: "/rag/ask",
} as const;

/** Giới hạn độ dài câu hỏi phía backend (`AskRequest.question`, max_length=2000). */
export const MAX_QUESTION_LENGTH = 2000;
