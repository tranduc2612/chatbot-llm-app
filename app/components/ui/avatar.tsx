import type { ComponentProps } from "react";
import { cn } from "~/lib/cn";

interface AvatarProps extends ComponentProps<"span"> {
  name: string;
}

/** Avatar chữ cái đầu, dạng squircle cùng hệ bo góc với control. */
export function Avatar({ name, className, ...props }: AvatarProps) {
  return (
    <span
      aria-hidden
      className={cn(
        "grid size-9 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-accent-500 to-accent-700 text-sm font-semibold text-white shadow-[inset_0_1px_0_rgb(255_255_255/0.3)]",
        className,
      )}
      {...props}
    >
      {name.trim().charAt(0).toUpperCase()}
    </span>
  );
}
