import type { Message } from "../../types";
import { useAutoScroll } from "../../hooks/use-auto-scroll";
import { MessageItem } from "./message-item";
import { ScrollToBottomButton } from "./scroll-to-bottom-button";

interface MessageListProps {
  messages: Message[];
  onRegenerate: () => void;
}

export function MessageList({ messages, onRegenerate }: MessageListProps) {
  const last = messages[messages.length - 1];
  const { containerRef, sentinelRef, isAtBottom, scrollToBottom } = useAutoScroll(
    messages.length,
    `${last?.status}:${last?.content.length}`,
  );

  return (
    <div className="relative min-h-0 flex-1">
      <div ref={containerRef} className="scroll-thin h-full overflow-y-auto">
        <div className="mx-auto flex w-full max-w-3xl flex-col gap-6 px-3 pt-4 pb-8 sm:gap-8 sm:px-4 sm:pt-6 2xl:max-w-4xl">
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
