import { useCallback, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { CaretDown, Check, Sparkle } from "@phosphor-icons/react";
import { Button } from "~/components/ui";
import { useClickOutside } from "~/hooks/use-click-outside";
import { cn } from "~/lib/cn";
import { springs } from "~/lib/motion";
import { MODELS, findModel } from "../../constants";

interface ModelPickerProps {
  value: string;
  onChange: (id: string) => void;
}

export function ModelPicker({ value, onChange }: ModelPickerProps) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const reduceMotion = useReducedMotion();
  const close = useCallback(() => setOpen(false), []);
  useClickOutside(rootRef, close, open);

  const current = findModel(value);

  return (
    <div ref={rootRef} className="relative">
      <Button
        variant="glass"
        size="sm"
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="listbox"
        aria-expanded={open}
        className="pr-2"
      >
        <Sparkle size={14} weight="fill" className="text-accent-600 dark:text-accent-400" />
        {current.name}
        <CaretDown size={14} className={cn("text-zinc-500 transition", open && "rotate-180")} />
      </Button>

      <AnimatePresence>
        {open && (
          <motion.ul
            role="listbox"
            initial={reduceMotion ? false : { opacity: 0, y: -6, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -6, scale: 0.97 }}
            transition={springs.snappy}
            className="glass absolute left-0 z-20 mt-2 w-[min(18rem,calc(100vw-1.5rem))] origin-top-left rounded-2xl p-1.5"
          >
            {MODELS.map((m) => {
              const selected = m.id === value;
              return (
                <li key={m.id}>
                  <button
                    type="button"
                    role="option"
                    aria-selected={selected}
                    onClick={() => {
                      onChange(m.id);
                      close();
                    }}
                    className={cn(
                      "flex w-full items-start gap-3 rounded-xl px-3 py-2.5 text-left transition",
                      selected ? "bg-white/70 dark:bg-white/10" : "hover:bg-white/50 dark:hover:bg-white/5",
                    )}
                  >
                    <div className="flex-1">
                      <p className="text-sm font-medium">{m.name}</p>
                      <p className="text-xs text-zinc-600 dark:text-zinc-400">{m.description}</p>
                    </div>
                    {selected && <Check size={16} weight="bold" className="mt-0.5 text-accent-600 dark:text-accent-400" />}
                  </button>
                </li>
              );
            })}
          </motion.ul>
        )}
      </AnimatePresence>
    </div>
  );
}
