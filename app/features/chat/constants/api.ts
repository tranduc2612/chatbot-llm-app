/** Đường dẫn endpoint, nối sau `getApiBaseUrl()` (`.../api/v1`). Backend: `api/route/rag.py`, router prefix `/rag`. */
export const CHAT_ENDPOINTS = {
  /**
   * POST { question, model?, conversation_id?, stream? }.
   * `stream: false` (mặc định) → JSON AskResponse. `stream: true` → `text/event-stream`:
   * start → sources → delta… → done | error (lỗi 400/404/422 vẫn là JSON trước khi stream;
   * client ngắt kết nối → server lưu phần đã sinh với status stopped).
   * Không có `conversation_id` → server tạo hội thoại mới. `model` bỏ trống → model của hội thoại → mặc định.
   */
  ask: "/rag/ask",
  /** GET → ModelInfo[] (model được phép chọn, theo thứ tự CF_MODELS; model đầu là mặc định). */
  models: "/rag/models",
} as const;

/** Giới hạn độ dài câu hỏi phía backend (`AskRequest.question`, max_length=2000). */
export const MAX_QUESTION_LENGTH = 2000;

/** Lịch sử hội thoại lưu trên server. Backend: `api/route/conversation.py`, prefix `/conversations`. */
export const CONVERSATION_ENDPOINTS = {
  /** GET ?skip&limit&search → { total, items } (mới nhất trước). Không có POST: tạo qua `/rag/ask`. */
  list: "/conversations",
  /** PATCH { title?, model?, is_pinned? } / DELETE (204). */
  detail: (id: string) => `/conversations/${encodeURIComponent(id)}`,
  /** GET ?before&limit → { items (cũ → mới), has_more }. */
  messages: (id: string) => `/conversations/${encodeURIComponent(id)}/messages`,
} as const;

/** Số hội thoại mỗi lần tải (backend cho tối đa 100). */
export const CONVERSATIONS_PAGE_SIZE = 50;
/** Số tin nhắn mỗi lần tải (backend cho tối đa 200). */
export const MESSAGES_PAGE_SIZE = 50;

/** Model trả lời xong nhưng không có nội dung (vd. model suy luận dùng hết token cho phần "nghĩ"). */
export const EMPTY_ANSWER_MESSAGE = "Model không trả về nội dung. Hãy thử lại hoặc chọn model khác.";
