import { BookOpenText, Code, Lightbulb, Translate, type Icon } from "@phosphor-icons/react";
import { motion, useReducedMotion } from "motion/react";
import { fadeUp } from "~/lib/motion";
import { PROMPT_SUGGESTIONS } from "../../constants";
import { SuggestionCard } from "./suggestion-card";

// Icon đi theo thứ tự PROMPT_SUGGESTIONS (giữ constants không phụ thuộc thư viện icon)
const SUGGESTION_ICONS: Icon[] = [Code, Lightbulb, BookOpenText, Translate];

export function EmptyState({ onPick }: { onPick: (prompt: string) => void }) {
  const reduceMotion = useReducedMotion();
  const enter = reduceMotion ? false : { opacity: 0, y: 12 };

  return (
    // Vùng cuộn riêng: màn hình thấp vẫn thấy ô nhập bên dưới
    <div className="scroll-thin min-h-0 flex-1 overflow-y-auto">
      <div className="mx-auto flex min-h-full w-full max-w-2xl flex-col justify-center px-4 py-6 sm:pb-10 2xl:max-w-3xl">
        <motion.h1
          initial={enter}
          animate={{ opacity: 1, y: 0 }}
          transition={fadeUp()}
          className="text-3xl leading-[1.05] font-semibold tracking-tighter text-balance sm:text-4xl md:text-5xl short:text-2xl"
        >
          Hôm nay bạn muốn hỏi gì?
        </motion.h1>
        <motion.p
          initial={enter}
          animate={{ opacity: 1, y: 0 }}
          transition={fadeUp(0.05)}
          className="mt-3 text-pretty text-zinc-600 dark:text-zinc-400 short:mt-1.5 short:text-sm"
        >
          Chọn một gợi ý bên dưới hoặc tự gõ câu hỏi của bạn.
        </motion.p>

        {/* 1 cột trên điện thoại dọc, 2 cột từ sm; trên màn hình thấp chuyển thành dải cuộn ngang */}
        <div className="mt-8 grid grid-cols-1 gap-3 sm:mt-10 sm:grid-cols-2 short:mt-4 short:flex short:snap-x short:overflow-x-auto short:pb-1 short:[&>*]:w-64 short:[&>*]:shrink-0 short:[&>*]:snap-start">
          {PROMPT_SUGGESTIONS.map((s, i) => (
            <SuggestionCard
              key={s.title}
              suggestion={s}
              icon={SUGGESTION_ICONS[i % SUGGESTION_ICONS.length]}
              index={i}
              onPick={onPick}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
