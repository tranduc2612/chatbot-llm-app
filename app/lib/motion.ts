import type { Transition } from "motion/react";

/** Đường cong ease-out dùng chung cho mọi chuyển động vào màn hình. */
export const EASE_OUT = [0.16, 1, 0.3, 1] as const;

export const springs = {
  /** Tin nhắn, phần tử nội dung xuất hiện */
  gentle: { type: "spring", stiffness: 260, damping: 28 },
  /** Menu, popover */
  snappy: { type: "spring", stiffness: 420, damping: 32 },
} satisfies Record<string, Transition>;

export const fadeUp = (delay = 0): Transition => ({ duration: 0.5, delay, ease: EASE_OUT });
