import { MutationObserver } from "@tanstack/react-query";
import { ApiError } from "~/lib/api-client";
import { clearTokens, getAccessToken, getRefreshToken, setTokens } from "~/lib/auth-tokens";
import { getQueryClient } from "~/lib/query-client";
import { SESSION_STORAGE_KEY } from "../constants";
import type { LoginValues, RegisterValues, User } from "../types";
import {
  authKeys,
  loginMutationOptions,
  meQueryOptions,
  registerMutationOptions,
  type UserResponse,
} from "./auth-api";

/**
 * Hợp đồng giữa UI và backend xác thực.
 * Lỗi ném ra là `Error` (message hiển thị được) hoặc `AuthFieldError` (gắn vào một ô của form).
 */
export interface AuthService {
  login(values: LoginValues): Promise<User>;
  register(values: Omit<RegisterValues, "confirmPassword">): Promise<User>;
  logout(): Promise<void>;
  /** Bản lưu tạm, đọc đồng bộ (chỉ client). */
  getCurrentUser(): User | null;
  /** Hỏi lại backend (`/auth/me`). Trả null nếu chưa đăng nhập hoặc phiên hết hạn. */
  fetchCurrentUser(): Promise<User | null>;
  /** Xóa phiên phía client (token + bản lưu tạm + cache query). */
  clearSession(): void;
}

/** Lỗi gắn với một ô cụ thể của form (vd. email đã được đăng ký). */
export class AuthFieldError<F extends string = string> extends Error {
  constructor(
    readonly field: F,
    message: string,
  ) {
    super(message);
    this.name = "AuthFieldError";
  }
}

/* ---------- Tiện ích ---------- */

export const toUser = (u: UserResponse): User => ({
  id: String(u.id),
  name: u.full_name?.trim() || u.username,
  email: u.email,
  username: u.username,
  role: u.role,
});

function readCachedUser(): User | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(SESSION_STORAGE_KEY);
    return raw ? (JSON.parse(raw) as User) : null;
  } catch {
    return null;
  }
}

const cacheUser = (user: User | null) =>
  user
    ? localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(user))
    : localStorage.removeItem(SESSION_STORAGE_KEY);

/** Lấy user hiện tại qua TanStack Query (cache `["auth","me"]`), lưu bản tạm. */
async function loadMe(force = false): Promise<User> {
  const client = getQueryClient();
  if (force) client.removeQueries({ queryKey: authKeys.me() });
  const user = toUser(await client.fetchQuery(meQueryOptions()));
  cacheUser(user);
  return user;
}

/* ---------- Diễn giải lỗi backend ---------- */

function loginError(err: unknown): Error {
  if (err instanceof ApiError) {
    if (err.status === 401) return new Error("Email/tên đăng nhập hoặc mật khẩu không đúng.");
    if (err.status === 403) return new Error("Tài khoản đã bị khóa. Liên hệ quản trị viên.");
    if (err.status === 422) return new Error("Thông tin đăng nhập không hợp lệ.");
  }
  return err instanceof Error ? err : new Error("Đăng nhập thất bại. Vui lòng thử lại.");
}

/** Tên field đầu tiên bị lỗi trong `detail` 422 của FastAPI. */
function invalidField(detail: unknown): string | undefined {
  if (!Array.isArray(detail)) return;
  const loc: unknown = detail[0]?.loc;
  return Array.isArray(loc) ? String(loc[loc.length - 1]) : undefined;
}

function registerError(err: unknown): Error {
  if (err instanceof ApiError) {
    if (err.status === 409) {
      const detail = String(err.detail ?? "").toLowerCase();
      if (detail.startsWith("username")) return new AuthFieldError("username", "Tên đăng nhập này đã có người dùng.");
      return new AuthFieldError("email", "Email này đã được đăng ký. Hãy đăng nhập.");
    }
    if (err.status === 422) {
      // Pydantic: detail = [{ loc: ["body", "<field>"], msg }]
      const field = invalidField(err.detail);
      if (field === "email") return new AuthFieldError("email", "Email không hợp lệ hoặc không được chấp nhận.");
      if (field === "username") return new AuthFieldError("username", "Tên đăng nhập không hợp lệ.");
      if (field === "password") return new AuthFieldError("password", "Mật khẩu không hợp lệ.");
      if (field === "full_name") return new AuthFieldError("name", "Tên hiển thị không hợp lệ.");
      return new Error(`Dữ liệu không hợp lệ: ${err.message}`);
    }
  }
  return err instanceof Error ? err : new Error("Đăng ký thất bại. Vui lòng thử lại.");
}

/* ---------- Implementation gọi backend FastAPI ---------- */

export const apiAuthService: AuthService = {
  async login({ identifier, password }) {
    try {
      const tokens = await new MutationObserver(getQueryClient(), loginMutationOptions()).mutate({
        username: identifier.trim(),
        password,
      });
      setTokens({ accessToken: tokens.access_token, refreshToken: tokens.refresh_token });
    } catch (err) {
      throw loginError(err);
    }
    return loadMe(true);
  },

  async register({ name, username, email, password }) {
    try {
      await new MutationObserver(getQueryClient(), registerMutationOptions()).mutate({
        email: email.trim().toLowerCase(),
        username: username.trim(),
        full_name: name.trim() || null,
        password,
      });
    } catch (err) {
      throw registerError(err);
    }
    // Backend không trả token khi đăng ký: đăng nhập luôn bằng thông tin vừa tạo
    return apiAuthService.login({ identifier: username, password });
  },

  async logout() {
    apiAuthService.clearSession();
  },

  getCurrentUser() {
    return getAccessToken() || getRefreshToken() ? readCachedUser() : null;
  },

  async fetchCurrentUser() {
    if (!getAccessToken() && !getRefreshToken()) return null;
    try {
      return await loadMe();
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        apiAuthService.clearSession();
        return null;
      }
      throw err; // lỗi mạng: giữ phiên, thử lại lần sau
    }
  },

  clearSession() {
    clearTokens();
    cacheUser(null);
    getQueryClient().removeQueries({ queryKey: authKeys.all });
  },
};

export const authService: AuthService = apiAuthService;
