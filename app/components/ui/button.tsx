import type { ComponentProps } from "react";
import { cn } from "~/lib/cn";

const variants = {
  /** Hành động chính: gradient màu nhấn + bóng cùng tông */
  primary: cn(
    "bg-gradient-to-b from-accent-600 to-accent-700 text-white",
    "shadow-[inset_0_1px_0_rgb(255_255_255/0.25),0_8px_20px_-10px_var(--color-accent-600)]",
    "hover:from-accent-700 hover:to-accent-700",
    "disabled:from-zinc-200 disabled:to-zinc-200 disabled:text-zinc-500 disabled:shadow-none",
    "dark:disabled:from-zinc-800 dark:disabled:to-zinc-800",
  ),
  inverse:
    "bg-zinc-900 text-zinc-50 shadow-[0_8px_20px_-12px_rgb(24_24_27/0.6)] hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-white",
  /** Nút phụ trên bề mặt kính */
  glass:
    "glass-soft text-zinc-800 hover:bg-white/75 dark:text-zinc-100 dark:hover:bg-white/10",
  ghost:
    "text-zinc-600 hover:bg-white/60 hover:text-zinc-900 dark:text-zinc-300 dark:hover:bg-white/10 dark:hover:text-zinc-100",
} as const;

const sizes = {
  xs: "gap-1.5 rounded-lg px-2 py-1 text-xs",
  sm: "gap-1.5 rounded-xl px-2.5 py-1.5 text-sm",
  md: "gap-2 rounded-xl px-3 py-2 text-sm",
} as const;

export type ButtonVariant = keyof typeof variants;
export type ButtonSize = keyof typeof sizes;

export interface ButtonProps extends ComponentProps<"button"> {
  variant?: ButtonVariant;
  size?: ButtonSize;
}

export function Button({ variant = "ghost", size = "md", type = "button", className, ...props }: ButtonProps) {
  return (
    <button
      type={type}
      className={cn(
        "inline-flex items-center justify-center font-medium transition duration-200 active:scale-[0.98] disabled:cursor-not-allowed disabled:active:scale-100",
        "focus-visible:ring-2 focus-visible:ring-accent-500/50 focus-visible:outline-none",
        sizes[size],
        variants[variant],
        className,
      )}
      {...props}
    />
  );
}
