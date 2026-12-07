import {
  clearTokens,
  getAccessToken,
  getRefreshToken,
  notifySessionExpired,
  setTokens,
} from "./auth-tokens";
import { getEnv } from "./env";

/**
 * HTTP client dùng chung cho backend (FastAPI).
 * Base URL lấy từ biến môi trường `API_BASE_URL` lúc chạy (xem `~/lib/env.ts`).
 * Tự gắn `Authorization: Bearer`, gặp 401 thì làm mới token qua `/auth/refresh` rồi thử lại một lần.
 */
export const getApiBaseUrl = () => getEnv().API_BASE_URL;

/** Endpoint làm mới token của backend (`api/route/auth.py`). */
const REFRESH_PATH = "/auth/refresh";

export class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
    readonly detail?: unknown,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

/**
 * FastAPI trả `{ detail: string }`, `{ detail: [{ msg, ... }] }` (lỗi validate 422)
 * hoặc `{ detail: { message, ... } }` (vd. 400 model không hợp lệ của /rag/ask).
 */
function messageFromDetail(detail: unknown): string | null {
  if (typeof detail === "string") return detail;
  if (detail && typeof detail === "object" && "message" in detail && typeof detail.message === "string") {
    return detail.message;
  }
  if (Array.isArray(detail)) {
    const msgs = detail.map((d) => (d && typeof d === "object" && "msg" in d ? String(d.msg) : null));
    return msgs.filter(Boolean).join("; ") || null;
  }
  return null;
}

const STATUS_MESSAGES: Record<number, string> = {
  401: "Phiên đăng nhập đã hết hạn hoặc bạn chưa đăng nhập.",
  403: "Bạn không có quyền thực hiện thao tác này.",
  404: "Không tìm thấy endpoint trên server.",
};

const connectionError = () =>
  new ApiError("Không kết nối được tới server. Kiểm tra backend đã chạy chưa.", 0);

export interface ApiRequestOptions {
  method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  /** Gửi dạng JSON. */
  body?: unknown;
  /** Gửi dạng `application/x-www-form-urlencoded` (vd. OAuth2 password form của `/auth/login`). */
  form?: Record<string, string>;
  /** Gửi dạng `multipart/form-data` (upload file). Không tự đặt Content-Type để trình duyệt thêm boundary. */
  formData?: FormData;
  signal?: AbortSignal;
  headers?: HeadersInit;
  /** false: không gắn token, không tự refresh (đăng nhập, đăng ký). Mặc định true. */
  auth?: boolean;
}

const buildUrl = (path: string) => `${getApiBaseUrl()}${path.startsWith("/") ? path : `/${path}`}`;

/* ---------- Làm mới token (gộp các request 401 đồng thời vào một lần gọi) ---------- */

let refreshing: Promise<boolean> | null = null;

/** true: đã có token mới. false: refresh token không hợp lệ. Lỗi mạng thì ném ApiError. */
function refreshTokens(): Promise<boolean> {
  const refreshToken = getRefreshToken();
  if (!refreshToken) return Promise.resolve(false);

  refreshing ??= (async () => {
    try {
      let res: Response;
      try {
        res = await fetch(buildUrl(REFRESH_PATH), {
          method: "POST",
          headers: { Accept: "application/json", "Content-Type": "application/json" },
          body: JSON.stringify({ refresh_token: refreshToken }),
        });
      } catch {
        throw connectionError();
      }
      if (!res.ok) return false;
      const data = (await res.json()) as { access_token: string; refresh_token: string };
      setTokens({ accessToken: data.access_token, refreshToken: data.refresh_token });
      return true;
    } finally {
      refreshing = null;
    }
  })();
  return refreshing;
}

/* ---------- Request ---------- */

async function send(path: string, options: ApiRequestOptions): Promise<Response> {
  const { method = "GET", body, form, formData, signal, headers, auth = true } = options;
  const token = auth ? getAccessToken() : null;

  let contentType: string | undefined;
  let payload: BodyInit | undefined;
  if (formData) {
    payload = formData;
  } else if (form) {
    contentType = "application/x-www-form-urlencoded";
    payload = new URLSearchParams(form);
  } else if (body !== undefined) {
    contentType = "application/json";
    payload = JSON.stringify(body);
  }

  try {
    return await fetch(buildUrl(path), {
      method,
      signal,
      headers: {
        Accept: "application/json",
        ...(contentType && { "Content-Type": contentType }),
        ...(token && { Authorization: `Bearer ${token}` }),
        ...headers,
      },
      body: payload,
    });
  } catch (err) {
    if (signal?.aborted) throw err; // giữ AbortError để UI hiển thị "đã dừng"
    throw connectionError();
  }
}

/** Đọc lỗi từ response không `ok` (body JSON `{ detail }` của FastAPI). */
async function toApiError(res: Response, auth: boolean): Promise<ApiError> {
  const data: unknown = await res.json().catch(() => null);
  const detail = data && typeof data === "object" && "detail" in data ? data.detail : undefined;
  // Request không cần đăng nhập (login...) ưu tiên `detail` của server để caller tự diễn giải
  const generic = auth ? STATUS_MESSAGES[res.status] : undefined;
  const message = generic ?? messageFromDetail(detail) ?? `Lỗi máy chủ (${res.status}).`;
  return new ApiError(message, res.status, detail);
}

/**
 * Gửi request (tự refresh token khi 401) và trả về `Response` khi `ok`, chưa đọc body.
 * Dùng cho response dạng stream (SSE); còn lại dùng `apiRequest`. Lỗi HTTP → `ApiError`.
 */
export async function apiFetch(path: string, options: ApiRequestOptions = {}): Promise<Response> {
  const auth = options.auth ?? true;
  let res = await send(path, options);

  if (res.status === 401 && auth && (getAccessToken() || getRefreshToken())) {
    if (await refreshTokens()) {
      res = await send(path, options);
    }
    if (res.status === 401) {
      // Refresh token cũng hết hạn/không hợp lệ: đăng xuất phía client
      clearTokens();
      notifySessionExpired();
    }
  }

  if (!res.ok) throw await toApiError(res, auth);
  return res;
}

export async function apiRequest<T>(path: string, options: ApiRequestOptions = {}): Promise<T> {
  const res = await apiFetch(path, options);
  const data: unknown = res.status === 204 ? null : await res.json().catch(() => null);
  return data as T;
}
