/*
  Lưu access/refresh token (JWT) của backend trong localStorage.
  Đặt ở lib (không ở feature auth) vì api-client cần đọc token và tự làm mới khi hết hạn.
  Chỉ chạy phía client; trên server mọi hàm đọc trả null.
*/

export const ACCESS_TOKEN_STORAGE_KEY = "llm-app:access-token";
export const REFRESH_TOKEN_STORAGE_KEY = "llm-app:refresh-token";

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

function read(key: string) {
  if (typeof window === "undefined") return null;
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

export const getAccessToken = () => read(ACCESS_TOKEN_STORAGE_KEY);
export const getRefreshToken = () => read(REFRESH_TOKEN_STORAGE_KEY);

export function setTokens({ accessToken, refreshToken }: AuthTokens) {
  localStorage.setItem(ACCESS_TOKEN_STORAGE_KEY, accessToken);
  localStorage.setItem(REFRESH_TOKEN_STORAGE_KEY, refreshToken);
}

export function clearTokens() {
  if (typeof window === "undefined") return;
  localStorage.removeItem(ACCESS_TOKEN_STORAGE_KEY);
  localStorage.removeItem(REFRESH_TOKEN_STORAGE_KEY);
}

/* Báo cho feature auth khi phiên hết hạn hẳn (refresh token cũng không dùng được). */
type Listener = () => void;
const expiredListeners = new Set<Listener>();

export function onSessionExpired(listener: Listener) {
  expiredListeners.add(listener);
  return () => void expiredListeners.delete(listener);
}

export function notifySessionExpired() {
  for (const listener of expiredListeners) listener();
}
