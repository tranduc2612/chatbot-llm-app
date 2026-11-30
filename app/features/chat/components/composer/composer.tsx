import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import { Paperclip } from "@phosphor-icons/react";
import { IconButton } from "~/components/ui";
import { useAutosizeTextarea } from "~/hooks/use-autosize-textarea";
import { SendButton } from "./send-button";

interface ComposerProps {
  onSend: (text: string) => void;
  onStop: () => void;
  isStreaming: boolean;
  /** Chưa cho gửi (vd. đang tải tin nhắn của hội thoại). Vẫn gõ được. */
  disabled?: boolean;
  /** Đổi giá trị này (vd. id hội thoại) để focus lại ô nhập. */
  focusKey?: string | null;
  placeholder?: string;
}

export function Composer({
  onSend,
  onStop,
  isStreaming,
  disabled = false,
  focusKey,
  placeholder = "Nhắn cho Lumen...",
}: ComposerProps) {
  const [value, setValue] = useState("");
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  useAutosizeTextarea(textareaRef, value);

  useEffect(() => {
    textareaRef.current?.focus();
  }, [focusKey]);

  const canSend = value.trim().length > 0 && !isStreaming && !disabled;

  const submit = () => {
    if (!canSend) return;
    onSend(value);
    setValue("");
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    submit();
  };

  // Enter: gửi, Shift+Enter: xuống dòng, bỏ qua khi đang gõ IME (tiếng Việt Telex...)
  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault();
      submit();
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="glass rounded-3xl p-2 sm:p-2.5 transition duration-200 focus-within:ring-4 focus-within:ring-accent-500/20"
    >
      <label htmlFor="composer-input" className="sr-only">
        Tin nhắn
      </label>
      <textarea
        id="composer-input"
        ref={textareaRef}
        rows={1}
        value={value}
        onChange={(e) => setValue(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder={placeholder}
        className="scroll-thin block max-h-[min(220px,35dvh)] w-full resize-none bg-transparent px-2.5 py-2 text-base sm:text-[15px] leading-6 text-zinc-900 outline-none placeholder:text-zinc-500 dark:text-zinc-100 dark:placeholder:text-zinc-400"
      />
      <div className="flex items-center justify-between pt-1">
        <IconButton label="Đính kèm tệp (sắp có)" className="text-zinc-600 dark:text-zinc-400">
          <Paperclip size={18} />
        </IconButton>
        <SendButton isStreaming={isStreaming} disabled={!canSend} onStop={onStop} />
      </div>
    </form>
  );
}
