import { useEffect } from "react";
import { Outlet, useNavigate } from "react-router";
import { PageLoader } from "~/components/page-loader";
import { AUTH_ROUTES, isAdmin, requireAdmin, useSession } from "~/features/auth";
import type { Route } from "./+types/admin-layout";

/**
 * Layout cho trang chỉ admin vào được (nằm trong ProtectedLayout, không thêm gì vào URL).
 * - clientLoader: chưa đăng nhập → /login; không phải admin → trang chủ.
 * - Đang ở trong trang mà role đổi (vd. `/auth/me` trả role mới) → cũng về trang chủ.
 */
export async function clientLoader({ request }: Route.ClientLoaderArgs) {
  await requireAdmin(request);
  return null;
}
clientLoader.hydrate = true as const;

export function HydrateFallback() {
  return <PageLoader />;
}

export default function AdminLayout() {
  const { user } = useSession();
  const navigate = useNavigate();

  useEffect(() => {
    if (user && !isAdmin(user)) navigate(AUTH_ROUTES.afterAuth, { replace: true });
  }, [user, navigate]);

  return <Outlet />;
}
