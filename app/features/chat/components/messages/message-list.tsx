import { useLayoutEffect, useRef } from "react";
import { Button } from "~/components/ui";
import type { Message } from "../../types";
import { useAutoScroll } from "../../hooks/use-auto-scroll";
import { MessageItem } from "./message-item";
import { ScrollToBottomButton } from "./scroll-to-bottom-button";

interface MessageListProps {
  messages: Message[];
  onRegenerate: () => void;
  /** Server còn tin cũ hơn tin đầu tiên. */
  hasOlder?: boolean;
  loadingOlder?: boolean;
  onLoadOlder?: () => void;
}

export function MessageList({ messages, onRegenerate, hasOlder = false, loadingOlder = false, onLoadOlder }: MessageListProps) {
  const first = messages[0];
  const last = messages[messages.length - 1];
  const { containerRef, sentinelRef, isAtBottom, scrollToBottom } = useAutoScroll(
    last?.id,
    `${last?.status}:${last?.content.length}`,
  );

  // Thêm tin cũ vào đầu: giữ nguyên đoạn đang đọc (bù phần chiều cao mới thêm phía trên)
  const heightBeforeLoad = useRef<number | null>(null);
  const loadOlder = () => {
    heightBeforeLoad.current = containerRef.current?.scrollHeight ?? null;
    onLoadOlder?.();
  };
  useLayoutEffect(() => {
    const el = containerRef.current;
    if (!el || heightBeforeLoad.current === null) return;
    el.scrollTop += el.scrollHeight - heightBeforeLoad.current;
    heightBeforeLoad.current = null;
  }, [first?.id, containerRef]);

  return (
    <div className="relative min-h-0 flex-1">
      {/* overflow-anchor: none — tự bù vị trí cuộn ở trên, tránh trình duyệt bù thêm lần nữa */}
      <div ref={containerRef} className="scroll-thin h-full overflow-y-auto [overflow-anchor:none]">
        <div className="mx-auto flex w-full max-w-3xl flex-col gap-6 px-3 pt-4 pb-8 sm:gap-8 sm:px-4 sm:pt-6 2xl:max-w-4xl">
          {hasOlder && (
            <Button
              variant="glass"
              size="sm"
              onClick={loadOlder}
              disabled={loadingOlder}
              aria-busy={loadingOlder}
              className="self-center"
            >
              {loadingOlder ? "Đang tải..." : "Tải tin nhắn cũ hơn"}
            </Button>
          )}
          {messages.map((message, i) => (
            <MessageItem
              key={message.id}
              message={message}
              isLast={i === messages.length - 1}
              onRegenerate={onRegenerate}
            />
          ))}
          <div ref={sentinelRef} />
        </div>
      </div>
      {!isAtBottom && <ScrollToBottomButton onClick={scrollToBottom} />}
    </div>
  );
}
