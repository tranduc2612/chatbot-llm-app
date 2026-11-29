import { memo } from "react";
import { motion, useReducedMotion } from "motion/react";
import { springs } from "~/lib/motion";
import type { Message } from "../../types";
import { AssistantMessage } from "./assistant-message";
import { UserMessage } from "./user-message";

interface MessageItemProps {
  message: Message;
  isLast: boolean;
  onRegenerate: () => void;
}

/** Chọn giao diện theo vai trò và thêm hiệu ứng xuất hiện. */
export const MessageItem = memo(function MessageItem({ message, isLast, onRegenerate }: MessageItemProps) {
  const reduceMotion = useReducedMotion();
  return (
    <motion.div
      initial={reduceMotion ? false : { opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={springs.gentle}
    >
      {message.role === "user" ? (
        <UserMessage message={message} />
      ) : (
        <AssistantMessage message={message} isLast={isLast} onRegenerate={onRegenerate} />
      )}
    </motion.div>
  );
});
