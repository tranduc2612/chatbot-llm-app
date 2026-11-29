import { useLayoutEffect, type RefObject } from "react";

/** Tự giãn chiều cao textarea theo nội dung, tối đa `maxHeight` px. */
export function useAutosizeTextarea(
  ref: RefObject<HTMLTextAreaElement | null>,
  value: string,
  maxHeight = 220,
) {
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = Math.min(el.scrollHeight, maxHeight) + "px";
  }, [ref, value, maxHeight]);
}
