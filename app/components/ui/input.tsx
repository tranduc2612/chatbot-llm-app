import type { ComponentProps } from "react";
import { cn } from "~/lib/cn";

const appearances = {
  solid: "border-zinc-300 bg-white dark:border-zinc-700 dark:bg-zinc-900",
  /** Dùng trên bề mặt kính mờ: nền bán trong suốt, viền nhạt. */
  glass:
    "border-zinc-900/15 bg-white/60 shadow-[inset_0_1px_2px_color-mix(in_oklch,var(--color-accent-900)_6%,transparent)] focus:bg-white/90 dark:border-white/10 dark:bg-zinc-950/40 dark:focus:bg-zinc-950/60",
} as const;

export interface InputProps extends ComponentProps<"input"> {
  invalid?: boolean;
  appearance?: keyof typeof appearances;
}

export function Input({ invalid, appearance = "solid", className, ...props }: InputProps) {
  return (
    <input
      aria-invalid={invalid || undefined}
      className={cn(
        "h-11 w-full rounded-xl border px-3.5 text-base sm:text-[15px] text-zinc-900 transition outline-none dark:text-zinc-100",
        "placeholder:text-zinc-500 focus:border-accent-500 focus:ring-4 focus:ring-accent-500/15",
        appearances[appearance],
        invalid && "border-red-500 focus:border-red-500 focus:ring-red-500/15 dark:border-red-500",
        className,
      )}
      {...props}
    />
  );
}
