import { getEnv } from "./env";

/**
 * HTTP client dùng chung cho backend (FastAPI).
 * Base URL lấy từ biến môi trường `API_BASE_URL` lúc chạy (xem `~/lib/env.ts`).
 */
export const getApiBaseUrl = () => getEnv().API_BASE_URL;

/** Key localStorage chứa access token (JWT) gửi kèm header `Authorization: Bearer`. */
export const ACCESS_TOKEN_STORAGE_KEY = "llm-app:access-token";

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

function getAccessToken() {
  if (typeof window === "undefined") return null;
  try {
    return localStorage.getItem(ACCESS_TOKEN_STORAGE_KEY);
  } catch {
    return null;
  }
}

/** FastAPI trả `{ detail: string }` hoặc `{ detail: [{ msg, ... }] }` (lỗi validate 422). */
function messageFromDetail(detail: unknown): string | null {
  if (typeof detail === "string") return detail;
  if (Array.isArray(detail)) {
    const msgs = detail.map((d) => (d && typeof d === "object" && "msg" in d ? String(d.msg) : null));
    return msgs.filter(Boolean).join("; ") || null;
  }
  return null;
}

const STATUS_MESSAGES: Record<number, string> = {
  401: "Bạn cần đăng nhập để dùng chức năng này.",
  403: "Bạn không có quyền thực hiện thao tác này.",
  404: "Không tìm thấy endpoint trên server.",
};

export interface ApiRequestOptions {
  method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  body?: unknown;
  signal?: AbortSignal;
  headers?: HeadersInit;
}

export async function apiRequest<T>(path: string, options: ApiRequestOptions = {}): Promise<T> {
  const { method = "GET", body, signal, headers } = options;
  const token = getAccessToken();

  let res: Response;
  try {
    res = await fetch(`${getApiBaseUrl()}${path.startsWith("/") ? path : `/${path}`}`, {
      method,
      signal,
      headers: {
        Accept: "application/json",
        ...(body !== undefined && { "Content-Type": "application/json" }),
        ...(token && { Authorization: `Bearer ${token}` }),
        ...headers,
      },
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch (err) {
    if (signal?.aborted) throw err; // giữ AbortError để UI hiển thị "đã dừng"
    throw new ApiError("Không kết nối được tới server. Kiểm tra backend đã chạy chưa.", 0);
  }

  const data: unknown = res.status === 204 ? null : await res.json().catch(() => null);

  if (!res.ok) {
    const detail = data && typeof data === "object" && "detail" in data ? data.detail : undefined;
    const message =
      STATUS_MESSAGES[res.status] ?? messageFromDetail(detail) ?? `Lỗi máy chủ (${res.status}).`;
    throw new ApiError(message, res.status, detail);
  }

  return data as T;
}
