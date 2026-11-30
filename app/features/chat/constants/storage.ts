/**
 * Tiền tố key localStorage của lịch sử hội thoại. Mỗi tài khoản một key:
 * `llm-app:conversations:<userId>` (xem `conversationsKey`).
 * Key không hậu tố là dữ liệu cũ (trước khi tách theo user), được chuyển cho tài khoản đầu tiên đăng nhập.
 */
export const CONVERSATIONS_STORAGE_KEY = "llm-app:conversations";

export const conversationsKey = (userId: string) => `${CONVERSATIONS_STORAGE_KEY}:${userId}`;
