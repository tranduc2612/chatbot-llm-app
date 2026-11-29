import { ArrowUp, Stop } from "@phosphor-icons/react";
import { Button, IconButton } from "~/components/ui";

interface SendButtonProps {
  isStreaming: boolean;
  disabled: boolean;
  onStop: () => void;
}

/** Nút gửi; khi model đang trả lời thì chuyển thành nút Dừng. */
export function SendButton({ isStreaming, disabled, onStop }: SendButtonProps) {
  if (isStreaming) {
    return (
      <Button variant="inverse" onClick={onStop} className="h-10">
        <Stop size={14} weight="fill" />
        Dừng
      </Button>
    );
  }
  return (
    <IconButton type="submit" variant="primary" label="Gửi tin nhắn" disabled={disabled} className="size-10">
      <ArrowUp size={18} weight="bold" />
    </IconButton>
  );
}
