import { ArrowClockwise } from "@phosphor-icons/react";
import { Button, CopyButton } from "~/components/ui";

interface MessageActionsProps {
  content: string;
  /** Chỉ tin nhắn cuối mới được tạo lại. */
  onRegenerate?: () => void;
}

export function MessageActions({ content, onRegenerate }: MessageActionsProps) {
  return (
    <div className="mt-2 -ml-2 flex gap-1 text-zinc-600 dark:text-zinc-400">
      <CopyButton text={content} />
      {onRegenerate && (
        <Button size="xs" onClick={onRegenerate}>
          <ArrowClockwise size={14} />
          Tạo lại
        </Button>
      )}
    </div>
  );
}
