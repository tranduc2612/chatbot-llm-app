import { MessageError } from "./message-error";

interface MessageListErrorProps {
  error?: string;
  onRetry: () => void;
}

/** Không tải được tin nhắn của hội thoại. */
export function MessageListError({ error, onRetry }: MessageListErrorProps) {
  return (
    <div className="min-h-0 flex-1">
      <div className="mx-auto w-full max-w-3xl px-3 pt-6 sm:px-4 2xl:max-w-4xl">
        <MessageError message={`Không tải được tin nhắn. ${error ?? ""}`.trim()} onRetry={onRetry} />
      </div>
    </div>
  );
}
