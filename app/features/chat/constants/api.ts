/** Đường dẫn endpoint, nối sau `getApiBaseUrl()` (`.../api/v1`). Backend: `api/route/rag.py`, router prefix `/rag`. */
export const CHAT_ENDPOINTS = {
  /** POST { question, model? } → AskResponse. `model` bỏ trống → model mặc định của backend. */
  ask: "/rag/ask",
  /** GET → ModelInfo[] (model được phép chọn, theo thứ tự CF_MODELS; model đầu là mặc định). */
  models: "/rag/models",
} as const;

/** Giới hạn độ dài câu hỏi phía backend (`AskRequest.question`, max_length=2000). */
export const MAX_QUESTION_LENGTH = 2000;
