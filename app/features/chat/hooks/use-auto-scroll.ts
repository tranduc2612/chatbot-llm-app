import { useEffect, useRef, useState } from "react";

/**
 * Tự cuộn khung chat xuống cuối khi có nội dung mới:
 * - luôn cuộn khi số tin nhắn tăng (người dùng vừa gửi)
 * - khi đang stream, chỉ cuộn nếu người dùng đang ở cuối (không giật khi họ cuộn lên đọc)
 * Dùng IntersectionObserver thay cho scroll listener.
 */
export function useAutoScroll(messageCount: number, contentKey: unknown) {
  const containerRef = useRef<HTMLDivElement>(null);
  const sentinelRef = useRef<HTMLDivElement>(null);
  const [isAtBottom, setIsAtBottom] = useState(true);
  const prevCount = useRef(messageCount);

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
    const hasNewMessage = messageCount > prevCount.current;
    prevCount.current = messageCount;
    if (el && (hasNewMessage || isAtBottom)) el.scrollTop = el.scrollHeight;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [messageCount, contentKey]);

  const scrollToBottom = () =>
    containerRef.current?.scrollTo({ top: containerRef.current.scrollHeight, behavior: "smooth" });

  return { containerRef, sentinelRef, isAtBottom, scrollToBottom };
}
