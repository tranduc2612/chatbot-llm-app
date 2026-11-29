import type { Message } from "../../types";

/** Bubble người dùng: kính phủ sắc xanh nhẹ, góc dưới phải nhọn hơn để chỉ hướng. */
export function UserMessage({ message }: { message: Message }) {
  return (
    <div className="flex justify-end">
      <div className="max-w-[88%] sm:max-w-[80%] rounded-2xl rounded-br-md border border-accent-200/70 bg-accent-50/80 px-4 py-2.5 text-[15px] leading-7 whitespace-pre-wrap text-zinc-900 shadow-[inset_0_1px_0_rgb(255_255_255/0.7)] dark:border-accent-700/30 dark:bg-accent-700/20 dark:text-zinc-50 dark:shadow-none">
        {message.content}
      </div>
    </div>
  );
}
