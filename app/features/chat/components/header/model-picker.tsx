import { useCallback, useEffect, useRef, useState, type KeyboardEvent } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { CaretDown, Check, Sparkle } from "@phosphor-icons/react";
import { Button } from "~/components/ui";
import { useClickOutside } from "~/hooks/use-click-outside";
import { cn } from "~/lib/cn";
import { springs } from "~/lib/motion";
import { useModels } from "../../hooks/use-models";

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

  const { options, current, isPending, isError, refetch } = useModels(value);
  const selectedId = current?.id;
  const triggerRef = useRef<HTMLButtonElement>(null);
  const optionRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const focusOption = (index: number) => {
    const n = options.length;
    if (n === 0) return;
    optionRefs.current[((index % n) + n) % n]?.focus();
  };

  /** Đóng menu và trả focus về nút mở (dùng khi chọn xong hoặc nhấn Esc). */
  const closeAndRefocus = () => {
    close();
    triggerRef.current?.focus();
  };

  // Mở menu → focus vào model đang chọn để dùng phím mũi tên ngay.
  useEffect(() => {
    if (open) focusOption(Math.max(0, options.findIndex((m) => m.id === selectedId)));
    // Chỉ chạy khi vừa mở (không theo value): đổi model trong lúc mở không cần kéo focus.
  }, [open]);

  const onTriggerKeyDown = (e: KeyboardEvent) => {
    if (!open && options.length > 0 && (e.key === "ArrowDown" || e.key === "ArrowUp")) {
      e.preventDefault();
      setOpen(true);
    }
  };

  const onListKeyDown = (e: KeyboardEvent) => {
    const index = optionRefs.current.findIndex((el) => el === document.activeElement);
    const keyMap: Record<string, () => void> = {
      ArrowDown: () => focusOption(index + 1),
      ArrowUp: () => focusOption(index - 1),
      Home: () => focusOption(0),
      End: () => focusOption(options.length - 1),
      Escape: closeAndRefocus,
    };
    if (e.key === "Tab") return close(); // để focus đi tiếp tự nhiên
    const action = keyMap[e.key];
    if (!action) return;
    e.preventDefault();
    e.stopPropagation();
    action();
  };

  return (
    <div ref={rootRef} className="relative">
      <Button
        ref={triggerRef}
        variant="glass"
        size="sm"
        // Lỗi tải danh sách: nhấn để thử lại (backend vẫn trả lời bằng model mặc định)
        onClick={() => (isError && !current ? void refetch() : setOpen((v) => !v))}
        onKeyDown={onTriggerKeyDown}
        disabled={isPending}
        aria-haspopup="listbox"
        aria-expanded={open}
        title={isError && !current ? "Không tải được danh sách model. Nhấn để thử lại." : current?.id}
        className="max-w-[min(18rem,calc(100vw-7rem))] pr-2"
      >
        <Sparkle size={14} weight="fill" className="shrink-0 text-accent-600 dark:text-accent-400" />
        <span className="truncate">{current?.name ?? (isPending ? "Đang tải model…" : "Model mặc định")}</span>
        <CaretDown size={14} className={cn("text-zinc-500 transition", open && "rotate-180")} />
      </Button>

      <AnimatePresence>
        {open && options.length > 0 && (
          <motion.ul
            role="listbox"
            aria-label="Chọn model"
            onKeyDown={onListKeyDown}
            initial={reduceMotion ? false : { opacity: 0, y: -6, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -6, scale: 0.97 }}
            transition={springs.snappy}
            className="glass absolute left-0 z-20 mt-2 w-[min(18rem,calc(100vw-1.5rem))] origin-top-left rounded-2xl p-1.5"
          >
            {options.map((m, i) => {
              const selected = m.id === selectedId;
              return (
                // role="none": bỏ vai trò listitem để option là con trực tiếp (về ngữ nghĩa) của listbox
                <li key={m.id} role="none">
                  <button
                    ref={(el) => {
                      optionRefs.current[i] = el;
                    }}
                    type="button"
                    role="option"
                    aria-selected={selected}
                    tabIndex={selected ? 0 : -1}
                    onClick={() => {
                      onChange(m.id);
                      closeAndRefocus();
                    }}
                    className={cn(
                      "flex w-full items-start gap-3 rounded-xl px-3 py-2.5 text-left transition",
                      selected ? "bg-white/70 dark:bg-white/10" : "hover:bg-white/50 dark:hover:bg-white/5",
                    )}
                  >
                    <div className="min-w-0 flex-1">
                      <p className="flex items-center gap-2 text-sm font-medium">
                        <span className="truncate">{m.name}</span>
                        {m.isDefault && (
                          <span className="shrink-0 rounded-full bg-accent-500/10 px-1.5 py-px text-[11px] font-medium text-accent-700 dark:text-accent-300">
                            Mặc định
                          </span>
                        )}
                      </p>
                      <p className="truncate text-xs text-zinc-600 dark:text-zinc-400" title={m.id}>
                        {m.description || m.id}
                      </p>
                    </div>
                    {selected && <Check size={16} weight="bold" className="mt-0.5 shrink-0 text-accent-600 dark:text-accent-400" />}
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
