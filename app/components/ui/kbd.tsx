import type { ComponentProps } from "react";
import { cn } from "~/lib/cn";

export function Kbd({ className, ...props }: ComponentProps<"kbd">) {
  return <kbd className={cn("font-mono text-[11px] text-zinc-400", className)} {...props} />;
}
