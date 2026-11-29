import { ArrowLeft } from "@phosphor-icons/react";
import { motion, useReducedMotion } from "motion/react";
import { Link, Outlet, useLocation } from "react-router";
import { AmbientBackdrop } from "~/components/ambient-backdrop";
import { Brand } from "~/components/brand";
import { AuthShowcase, AuthTabs } from "~/features/auth";
import { fadeUp, springs } from "~/lib/motion";

/**
 * Layout cho /login và /register: nền gradient động, giới thiệu bên trái,
 * thẻ kính mờ chứa form bên phải. Dưới lg chỉ còn thẻ form.
 */
export default function AuthLayout() {
  const { pathname } = useLocation();
  const reduceMotion = useReducedMotion();

  return (
    <div className="relative isolate min-h-[100dvh] overflow-hidden bg-zinc-50 dark:bg-zinc-950">
      <AmbientBackdrop intensity="vivid" />

      <div className="mx-auto flex min-h-[100dvh] max-w-6xl flex-col px-4 pt-[max(1rem,env(safe-area-inset-top))] pb-[max(1.25rem,env(safe-area-inset-bottom))] sm:px-8 sm:pt-6 lg:px-10 2xl:max-w-7xl short:pt-3">
        <header className="flex items-center justify-between">
          <Link to="/" aria-label="Lumen Chat">
            <Brand />
          </Link>
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-sm text-zinc-600 transition hover:bg-white/50 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-white/5 dark:hover:text-zinc-100"
          >
            <ArrowLeft size={16} />
            Về trang chat
          </Link>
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
          Bản demo: tài khoản chỉ lưu trên trình duyệt này.
        </footer>
      </div>
    </div>
  );
}
