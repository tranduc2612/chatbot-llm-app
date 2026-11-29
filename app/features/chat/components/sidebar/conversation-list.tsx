import { useMemo } from "react";
import { ChatCircle } from "@phosphor-icons/react";
import type { Conversation } from "../../types";
import { groupConversationsByDate } from "../../utils/group-by-date";
import { ConversationItem } from "./conversation-item";

interface ConversationListProps {
  conversations: Conversation[];
  activeId: string | null;
  onSelect: (id: string) => void;
  onDelete: (id: string) => void;
}

export function ConversationList({ conversations, activeId, onSelect, onDelete }: ConversationListProps) {
  const groups = useMemo(() => groupConversationsByDate(conversations), [conversations]);

  if (groups.length === 0) {
    return (
      <div className="mt-10 px-3 text-center text-sm text-zinc-500 dark:text-zinc-400">
        <span className="glass-soft mx-auto mb-3 grid size-11 place-items-center rounded-xl">
          <ChatCircle size={22} className="text-accent-600 dark:text-accent-400" />
        </span>
        Chưa có hội thoại nào. Hãy bắt đầu bằng một câu hỏi.
      </div>
    );
  }

  return groups.map((group) => (
    <section key={group.label} className="mb-4" aria-label={group.label}>
      <h2 className="px-3 pb-1.5 text-xs font-medium text-zinc-500 dark:text-zinc-400">{group.label}</h2>
      <ul className="space-y-0.5">
        {group.items.map((c) => (
          <ConversationItem
            key={c.id}
            conversation={c}
            isActive={c.id === activeId}
            onSelect={onSelect}
            onDelete={onDelete}
          />
        ))}
      </ul>
    </section>
  ));
}
