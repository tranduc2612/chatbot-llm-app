/** Bản lưu tạm thông tin user (để hiện ngay khi tải trang, trước khi `/auth/me` trả về). */
export const SESSION_STORAGE_KEY = "llm-app:session";

/** Khớp ràng buộc của backend (`schemas/user.py`). */
export const PASSWORD_MIN_LENGTH = 8;
export const PASSWORD_MAX_LENGTH = 128;
export const USERNAME_MIN_LENGTH = 3;
export const USERNAME_MAX_LENGTH = 100;
export const USERNAME_PATTERN = /^[A-Za-z0-9_.-]+$/;

/** Endpoint auth, nối sau `getApiBaseUrl()` (`.../api/v1`). Backend: `api/route/auth.py`. */
export const AUTH_ENDPOINTS = {
  login: "/auth/login",
  register: "/auth/register",
  me: "/auth/me",
} as const;

export const AUTH_ROUTES = {
  login: "/login",
  register: "/register",
  afterAuth: "/",
} as const;

/** Trang chỉ dành cho admin (bọc bởi `layouts/admin-layout.tsx`). */
export const ADMIN_ROUTES = {
  documents: "/admin/documents",
} as const;
