import { useEffect, useRef } from "react";

/**
 * Đăng ký phím tắt dạng `mod+k` (mod = Cmd trên macOS, Ctrl trên hệ khác).
 * Handler mới nhất luôn được gọi mà không cần đăng ký lại listener.
 */
export function useHotkey(combo: string, handler: (e: KeyboardEvent) => void) {
  const handlerRef = useRef(handler);
  handlerRef.current = handler;

  useEffect(() => {
    const parts = combo.toLowerCase().split("+");
    const key = parts.pop();
    const needMod = parts.includes("mod");
    const needShift = parts.includes("shift");

    const onKey = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() !== key) return;
      if (needMod !== (e.metaKey || e.ctrlKey)) return;
      if (needShift !== e.shiftKey) return;
      e.preventDefault();
      handlerRef.current(e);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [combo]);
}
