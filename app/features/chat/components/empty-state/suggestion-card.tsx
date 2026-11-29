import type { Icon } from "@phosphor-icons/react";
import { motion, useReducedMotion } from "motion/react";
import { fadeUp } from "~/lib/motion";
import type { PromptSuggestion } from "../../types";

interface SuggestionCardProps {
  suggestion: PromptSuggestion;
  icon: Icon;
  index: number;
  onPick: (prompt: string) => void;
}

export function SuggestionCard({ suggestion, icon: IconComponent, index, onPick }: SuggestionCardProps) {
  const reduceMotion = useReducedMotion();
  return (
    <motion.button
      type="button"
      onClick={() => onPick(suggestion.prompt)}
      initial={reduceMotion ? false : { opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={fadeUp(0.1 + index * 0.06)}
      className="glass-soft group flex items-start gap-3.5 rounded-2xl p-4 text-left transition duration-200 hover:-translate-y-0.5 hover:bg-white/70 active:translate-y-0 active:scale-[0.99] dark:hover:bg-white/10"
    >
      <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-white/70 text-accent-600 shadow-[inset_0_1px_0_rgb(255_255_255/0.8)] transition group-hover:bg-gradient-to-br group-hover:from-accent-500 group-hover:to-accent-700 group-hover:text-white dark:bg-white/10 dark:text-accent-400 dark:shadow-none">
        <IconComponent size={18} weight="duotone" />
      </span>
      <div className="min-w-0">
        <p className="text-sm font-semibold">{suggestion.title}</p>
        <p className="mt-0.5 line-clamp-2 text-sm text-zinc-600 dark:text-zinc-400">{suggestion.prompt}</p>
      </div>
    </motion.button>
  );
}
