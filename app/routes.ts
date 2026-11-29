import { type RouteConfig, index, layout, route } from "@react-router/dev/routes";

export default [
  // Trang chat (layout sidebar nằm trong ChatPage)
  index("routes/home.tsx"),

  // Nhóm trang xác thực dùng chung AuthLayout; layout() không thêm gì vào URL
  layout("layouts/auth-layout.tsx", [
    route("login", "routes/login.tsx"), //       /login
    route("register", "routes/register.tsx"), // /register
  ]),
] satisfies RouteConfig;
