import { redirect } from "react-router";
import { getAccessToken, getRefreshToken } from "~/lib/auth-tokens";
import { AUTH_ROUTES } from "./constants";
import { authService } from "./services/auth-service";
import type { User } from "./types";

/*
  Route guard, gọi trong `clientLoader` (token nằm ở localStorage nên chỉ kiểm tra được phía client).
  Kiểm tra nhanh, đồng bộ: có token là coi như đã đăng nhập; token sai/hết hạn sẽ bị phát hiện
  khi gọi API (refresh hỏng → phiên hết hạn → layout chuyển về /login).
*/

export const REDIRECT_PARAM = "redirectTo";

/** Có token đã lưu (chỉ client). */
export const hasStoredSession = () => Boolean(getAccessToken() || getRefreshToken());

/** Chỉ chấp nhận đường dẫn nội bộ ("/..."), chặn open redirect kiểu "//evil.com" hay "https://...". */
export function safeRedirect(to: string | null | undefined, fallback: string = AUTH_ROUTES.afterAuth) {
  if (!to || !to.startsWith("/") || to.startsWith("//") || to.startsWith("/\\")) return fallback;
  return to;
}

/** URL trang đăng nhập, kèm đường dẫn để quay lại sau khi đăng nhập. */
export function loginUrl(returnTo?: string) {
  const target = safeRedirect(returnTo, "");
  if (!target || target === AUTH_ROUTES.afterAuth) return AUTH_ROUTES.login;
  return `${AUTH_ROUTES.login}?${new URLSearchParams({ [REDIRECT_PARAM]: target })}`;
}

/** Trang cần đăng nhập: chưa có phiên → ném redirect sang /login. */
export function requireAuth(request: Request) {
  if (hasStoredSession()) return;
  const url = new URL(request.url);
  throw redirect(loginUrl(url.pathname + url.search));
}

/** Trang chỉ dành cho khách (login, register): đã đăng nhập → về trang đích. */
export function requireGuest(request: Request) {
  if (!hasStoredSession()) return;
  throw redirect(redirectTarget(request));
}

/** Trang đích sau khi đăng nhập/đăng ký, lấy từ `?redirectTo=` (đã lọc). */
export const redirectTarget = (request: Request) =>
  safeRedirect(new URL(request.url).searchParams.get(REDIRECT_PARAM));

/** User có quyền admin không. */
export const isAdmin = (user: User | null | undefined) => user?.role === "admin";

/**
 * Trang chỉ dành cho admin: chưa đăng nhập → /login; không phải admin → trang chủ.
 * Hỏi `/auth/me` (có cache TanStack Query) để lấy role mới nhất; lỗi mạng thì dùng bản lưu tạm.
 * Đây chỉ là chặn ở giao diện, backend vẫn tự kiểm tra quyền (403).
 */
export async function requireAdmin(request: Request) {
  requireAuth(request);
  let user: User | null;
  try {
    user = await authService.fetchCurrentUser();
  } catch {
    user = authService.getCurrentUser();
  }
  if (!user) {
    const url = new URL(request.url);
    throw redirect(loginUrl(url.pathname + url.search));
  }
  if (!isAdmin(user)) throw redirect(AUTH_ROUTES.afterAuth);
  return user;
}
