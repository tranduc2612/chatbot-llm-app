import { motion, useReducedMotion } from "motion/react";
import { useEffect } from "react";
import { Outlet, useLocation, useNavigate } from "react-router";
import { AmbientBackdrop } from "~/components/ambient-backdrop";
import { Brand } from "~/components/brand";
import { PageLoader } from "~/components/page-loader";
import {
  AuthShowcase,
  AuthTabs,
  hasStoredSession,
  REDIRECT_PARAM,
  requireGuest,
  safeRedirect,
} from "~/features/auth";
import { fadeUp, springs } from "~/lib/motion";
import type { Route } from "./+types/auth-layout";

/** Chỉ dành cho khách: đã đăng nhập thì chuyển về trang đích (`?redirectTo=` hoặc "/"). */
export async function clientLoader({ request }: Route.ClientLoaderArgs) {
  requireGuest(request);
  return null;
}
clientLoader.hydrate = true as const;

export function HydrateFallback() {
  return <PageLoader intensity="vivid" className="bg-zinc-50 dark:bg-zinc-950" />;
}

/**
 * Layout cho /login và /register: nền gradient động, giới thiệu bên trái,
 * thẻ kính mờ chứa form bên phải. Dưới lg chỉ còn thẻ form.
 */
export default function AuthLayout() {
  const { pathname, search } = useLocation();
  const navigate = useNavigate();
  const reduceMotion = useReducedMotion();

  // clientLoader chỉ kiểm tra lúc vào trang. Nếu tab khác đăng nhập trong lúc trang này đang mở
  // (sự kiện `storage` chỉ bắn sang các tab khác) thì cũng chuyển về trang đích ngay.
  useEffect(() => {
    const onStorage = () => {
      if (!hasStoredSession()) return;
      navigate(safeRedirect(new URLSearchParams(search).get(REDIRECT_PARAM)), { replace: true });
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, [navigate, search]);

  return (
    <div className="relative isolate min-h-[100dvh] overflow-hidden bg-zinc-50 dark:bg-zinc-950">
      <AmbientBackdrop intensity="vivid" />

      <div className="mx-auto flex min-h-[100dvh] max-w-6xl flex-col px-4 pt-[max(1rem,env(safe-area-inset-top))] pb-[max(1.25rem,env(safe-area-inset-bottom))] sm:px-8 sm:pt-6 lg:px-10 2xl:max-w-7xl short:pt-3">
        <header className="flex items-center justify-between">
          <Brand />
        </header>

        <div className="grid flex-1 items-center gap-12 py-6 sm:py-10 lg:grid-cols-[1fr_420px] xl:grid-cols-[1fr_440px] xl:gap-20 short:py-4">
          <AuthShowcase />

          <motion.main
            initial={reduceMotion ? false : { opacity: 0, y: 24, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={springs.gentle}
            className="glass mx-auto w-full max-w-[440px] rounded-3xl p-5 sm:p-8 short:p-5"
          >
            <AuthTabs />
            {/* key theo URL: mỗi lần đổi tab, nội dung form mờ dần vào */}
            <motion.div
              key={pathname}
              initial={reduceMotion ? false : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={fadeUp()}
              className="mt-6 sm:mt-8 short:mt-4"
            >
              <Outlet />
            </motion.div>
          </motion.main>
        </div>

        <footer className="text-center text-xs text-zinc-600 lg:text-left dark:text-zinc-400">
          Đăng nhập để dùng Lumen Chat.
        </footer>
      </div>
    </div>
  );
}
