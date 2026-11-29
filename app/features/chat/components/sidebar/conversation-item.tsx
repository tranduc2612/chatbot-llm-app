import { Trash } from "@phosphor-icons/react";
import { cn } from "~/lib/cn";
import type { Conversation } from "../../types";

interface ConversationItemProps {
  conversation: Conversation;
  isActive: boolean;
  onSelect: (id: string) => void;
  onDelete: (id: string) => void;
}

export function ConversationItem({ conversation, isActive, onSelect, onDelete }: ConversationItemProps) {
  const { id, title } = conversation;
  return (
    <li className="group relative">
      <button
        type="button"
        onClick={() => onSelect(id)}
        aria-current={isActive ? "page" : undefined}
        className={cn(
          "w-full truncate rounded-xl py-2 pr-9 pl-3 pointer-coarse:py-2.5 pointer-coarse:pr-11 text-left text-sm transition duration-200",
          isActive
            ? "bg-white/80 font-medium text-zinc-900 shadow-[0_1px_3px_color-mix(in_oklch,var(--color-accent-900)_8%,transparent),inset_0_1px_0_rgb(255_255_255/0.8)] dark:bg-white/10 dark:text-zinc-50 dark:shadow-none"
            : "text-zinc-700 hover:bg-white/50 dark:text-zinc-300 dark:hover:bg-white/5",
        )}
      >
        {title}
      </button>
      <button
        type="button"
        onClick={() => onDelete(id)}
        aria-label={`Xóa hội thoại ${title}`}
        className="absolute top-1/2 right-1.5 -translate-y-1/2 rounded-lg p-1 text-zinc-500 opacity-0 transition group-hover:opacity-100 touch:opacity-100 pointer-coarse:p-2 hover:bg-white/80 hover:text-red-600 focus-visible:opacity-100 dark:hover:bg-white/10 dark:hover:text-red-400"
      >
        <Trash size={14} />
      </button>
    </li>
  );
}
