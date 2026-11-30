import { useEffect, useRef, useState } from "react";

/**
 * Tự cuộn khung chat xuống cuối khi có nội dung mới:
 * - luôn cuộn khi tin cuối đổi (người dùng vừa gửi, hoặc mở hội thoại khác);
 *   tải thêm tin cũ ở đầu danh sách thì không cuộn
 * - khi đang stream, chỉ cuộn nếu người dùng đang ở cuối (không giật khi họ cuộn lên đọc)
 * Dùng IntersectionObserver thay cho scroll listener.
 */
export function useAutoScroll(lastMessageKey: string | undefined, contentKey: unknown) {
  const containerRef = useRef<HTMLDivElement>(null);
  const sentinelRef = useRef<HTMLDivElement>(null);
  const [isAtBottom, setIsAtBottom] = useState(true);
  const prevLastKey = useRef(lastMessageKey);

  useEffect(() => {
    const sentinel = sentinelRef.current;
    if (!sentinel) return;
    const observer = new IntersectionObserver(([entry]) => setIsAtBottom(entry.isIntersecting), {
      root: containerRef.current,
      rootMargin: "0px 0px 80px 0px",
    });
    observer.observe(sentinel);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const el = containerRef.current;
    const hasNewMessage = lastMessageKey !== prevLastKey.current;
    prevLastKey.current = lastMessageKey;
    if (el && (hasNewMessage || isAtBottom)) el.scrollTop = el.scrollHeight;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lastMessageKey, contentKey]);

  const scrollToBottom = () =>
    containerRef.current?.scrollTo({ top: containerRef.current.scrollHeight, behavior: "smooth" });

  return { containerRef, sentinelRef, isAtBottom, scrollToBottom };
}
