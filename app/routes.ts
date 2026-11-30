import { type RouteConfig, index, layout, route } from "@react-router/dev/routes";

export default [
  // Trang cần đăng nhập: ProtectedLayout chặn khi chưa có phiên (layout() không thêm gì vào URL)
  layout("layouts/protected-layout.tsx", [
    // Trang chat (layout sidebar nằm trong ChatPage)
    index("routes/home.tsx"),

    // Trang chỉ dành cho admin: AdminLayout chặn user không phải admin
    layout("layouts/admin-layout.tsx", [
      route("admin/documents", "routes/admin-documents.tsx"), // /admin/documents
    ]),
  ]),

  // Trang chỉ dành cho khách, dùng chung AuthLayout; đã đăng nhập thì về trang chat
  layout("layouts/auth-layout.tsx", [
    route("login", "routes/login.tsx"), //       /login
    route("register", "routes/register.tsx"), // /register
  ]),
] satisfies RouteConfig;
