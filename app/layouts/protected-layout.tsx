import { useEffect } from "react";
import { Outlet, useLocation, useNavigate } from "react-router";
import { PageLoader } from "~/components/page-loader";
import { hasStoredSession, loginUrl, requireAuth, useSession } from "~/features/auth";
import type { Route } from "./+types/protected-layout";

/**
 * Layout cho các trang cần đăng nhập (không thêm gì vào URL).
 * - clientLoader: chưa có token → /login?redirectTo=<trang hiện tại>.
 * - Đang ở trong trang mà đăng xuất / phiên hết hạn → cũng chuyển về /login.
 */
export async function clientLoader({ request }: Route.ClientLoaderArgs) {
  requireAuth(request);
  return null;
}
// SSR không đọc được localStorage: server render HydrateFallback, client kiểm tra rồi mới render trang
clientLoader.hydrate = true as const;

export function HydrateFallback() {
  return <PageLoader />;
}

export default function ProtectedLayout() {
  const { user, ready } = useSession();
  const navigate = useNavigate();
  const { pathname, search } = useLocation();

  useEffect(() => {
    // Chỉ chuyển khi token đã bị xóa (đăng xuất / refresh hỏng). Còn token mà chưa có user
    // (vd. lỗi mạng khi gọi /auth/me) thì ở lại, tránh vòng lặp với guard của /login.
    if (ready && !user && !hasStoredSession()) navigate(loginUrl(pathname + search), { replace: true });
  }, [ready, user, navigate, pathname, search]);

  return <Outlet />;
}
