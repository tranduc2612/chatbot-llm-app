import { cn } from "~/lib/cn";
import type { Message } from "../../types";
import { Markdown } from "../markdown";
import { AssistantAvatar } from "./assistant-avatar";
import { MessageActions } from "./message-actions";
import { MessageError } from "./message-error";
import { ThinkingSkeleton } from "./thinking-skeleton";

interface AssistantMessageProps {
  message: Message;
  isLast: boolean;
  onRegenerate: () => void;
}

export function AssistantMessage({ message, isLast, onRegenerate }: AssistantMessageProps) {
  const { status, content } = message;
  const isFinished = status === "done" || status === "stopped";

  return (
    <div className="flex gap-3 sm:gap-4">
      <AssistantAvatar />
      <div className="min-w-0 flex-1 text-[15px]">
        {status === "pending" ? (
          <ThinkingSkeleton />
        ) : (
          <div className={cn(status === "streaming" && "stream-caret")}>
            <Markdown content={content} />
          </div>
        )}

        {status === "error" && <MessageError message={message.error} onRetry={onRegenerate} />}
        {status === "stopped" && <p className="mt-2 text-xs text-zinc-600 dark:text-zinc-400">Đã dừng phản hồi.</p>}
        {isFinished && content && (
          <MessageActions content={content} onRegenerate={isLast ? onRegenerate : undefined} />
        )}
      </div>
    </div>
  );
}
