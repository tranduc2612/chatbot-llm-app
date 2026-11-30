import { ChatsCircle, ClockCounterClockwise, Lightning } from "@phosphor-icons/react";
import { motion, useReducedMotion } from "motion/react";
import { fadeUp } from "~/lib/motion";

const HIGHLIGHTS = [
  { icon: Lightning, title: "Trả lời rõ ràng", text: "Câu trả lời trình bày bằng Markdown, chép code chỉ một chạm." },
  { icon: ClockCounterClockwise, title: "Lưu lịch sử hội thoại", text: "Lưu trên trình duyệt này, riêng cho từng tài khoản." },
  { icon: ChatsCircle, title: "Chọn model cho từng câu hỏi", text: "Nhanh cho câu ngắn, sâu cho bài toán khó." },
];

/** Cột giới thiệu bên trái trang auth (chỉ hiện từ lg). */
export function AuthShowcase() {
  const reduceMotion = useReducedMotion();
  const enter = reduceMotion ? false : { opacity: 0, y: 16 };

  return (
    <section className="hidden max-w-lg lg:block xl:max-w-xl">
      <motion.h2
        initial={enter}
        animate={{ opacity: 1, y: 0 }}
        transition={fadeUp(0.1)}
        className="text-5xl leading-[1.05] xl:text-6xl font-semibold tracking-tighter text-balance text-zinc-900 dark:text-zinc-50"
      >
        Hỏi nhanh, hiểu sâu, quay lại bất cứ lúc nào.
      </motion.h2>

      <ul className="mt-12 grid gap-3">
        {HIGHLIGHTS.map(({ icon: Icon, title, text }, i) => (
          <motion.li
            key={title}
            initial={reduceMotion ? false : { opacity: 0, x: -12 }}
            animate={{ opacity: 1, x: 0 }}
            transition={fadeUp(0.25 + i * 0.08)}
            className="glass-soft flex items-center gap-4 rounded-2xl p-4"
          >
            <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-accent-600 text-white shadow-[0_6px_16px_-6px_var(--color-accent-600)]">
              <Icon size={20} weight="duotone" />
            </span>
            <div>
              <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">{title}</p>
              <p className="text-sm text-zinc-600 dark:text-zinc-400">{text}</p>
            </div>
          </motion.li>
        ))}
      </ul>
    </section>
  );
}
