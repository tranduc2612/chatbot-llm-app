import { motion } from "motion/react";
import { NavLink, useLocation } from "react-router";
import { cn } from "~/lib/cn";
import { springs } from "~/lib/motion";
import { AUTH_ROUTES } from "../constants";

const TABS = [
  { to: AUTH_ROUTES.login, label: "Đăng nhập" },
  { to: AUTH_ROUTES.register, label: "Đăng ký" },
];

/** Chuyển giữa đăng nhập và đăng ký; nền tab đang chọn trượt theo bằng layoutId. */
export function AuthTabs() {
  // Giữ `?redirectTo=` khi chuyển giữa đăng nhập và đăng ký
  const { search } = useLocation();
  return (
    <nav aria-label="Chọn hình thức" className="glass-soft grid grid-cols-2 rounded-xl p-1">
      {TABS.map((tab) => (
        <NavLink
          key={tab.to}
          to={{ pathname: tab.to, search }}
          replace
          className={({ isActive }) =>
            cn(
              "relative rounded-lg py-2 text-center text-sm font-medium transition-colors",
              isActive
                ? "text-zinc-900 dark:text-zinc-50"
                : "text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100",
            )
          }
        >
          {({ isActive }) => (
            <>
              {isActive && (
                <motion.span
                  layoutId="auth-tab-indicator"
                  transition={springs.snappy}
                  className="absolute inset-0 rounded-lg bg-white shadow-[0_1px_3px_color-mix(in_oklch,var(--color-accent-900)_12%,transparent)] dark:bg-zinc-700/80 dark:shadow-none"
                />
              )}
              <span className="relative">{tab.label}</span>
            </>
          )}
        </NavLink>
      ))}
    </nav>
  );
}
