import { useMemo } from "react";
import { ChatCircle } from "@phosphor-icons/react";
import { Button, Skeleton } from "~/components/ui";
import type { Conversation, LoadStatus } from "../../types";
import { groupConversationsByDate } from "../../utils/group-by-date";
import { ConversationItem } from "./conversation-item";

interface ConversationListProps {
  conversations: Conversation[];
  activeId: string | null;
  /** Trạng thái tải danh sách từ server. */
  status: LoadStatus;
  error: string | null;
  hasMore: boolean;
  onSelect: (id: string) => void;
  onDelete: (id: string) => void;
  /** Tải lại trang đầu (khi chưa có gì). */
  onRetry: () => void;
  onLoadMore: () => void;
}

export function ConversationList({
  conversations,
  activeId,
  status,
  error,
  hasMore,
  onSelect,
  onDelete,
  onRetry,
  onLoadMore,
}: ConversationListProps) {
  const groups = useMemo(() => groupConversationsByDate(conversations), [conversations]);
  const isLoading = status === "loading";

  if (groups.length === 0) {
    if (status === "idle" || isLoading) {
      return (
        <div role="status" aria-label="Đang tải lịch sử hội thoại" className="space-y-2 px-3 pt-1">
          <Skeleton className="h-3 w-16" />
          {[80, 64, 72, 56, 68].map((w) => (
            <Skeleton key={w} className="h-4" style={{ width: `${w}%` }} />
          ))}
        </div>
      );
    }
    if (status === "error") {
      return (
        <div role="alert" className="mt-10 px-3 text-center text-sm text-zinc-600 dark:text-zinc-400">
          <p>Không tải được lịch sử hội thoại.</p>
          {error && <p className="mt-1 text-xs text-zinc-500">{error}</p>}
          <Button variant="glass" size="sm" onClick={onRetry} className="mt-3">
            Thử lại
          </Button>
        </div>
      );
    }
    return (
      <div className="mt-10 px-3 text-center text-sm text-zinc-500 dark:text-zinc-400">
        <span className="glass-soft mx-auto mb-3 grid size-11 place-items-center rounded-xl">
          <ChatCircle size={22} className="text-accent-600 dark:text-accent-400" />
        </span>
        Chưa có hội thoại nào. Hãy bắt đầu bằng một câu hỏi.
      </div>
    );
  }

  return (
    <>
      {groups.map((group) => (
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
      ))}

      {status === "error" && (
        <p role="alert" className="px-3 pb-2 text-xs text-red-700 dark:text-red-400">
          {error ?? "Không tải được thêm hội thoại."}
        </p>
      )}
      {(hasMore || status === "error") && (
        <Button
          variant="ghost"
          size="sm"
          onClick={status === "error" && !hasMore ? onRetry : onLoadMore}
          disabled={isLoading}
          aria-busy={isLoading}
          className="w-full"
        >
          {isLoading ? "Đang tải..." : status === "error" ? "Thử lại" : "Xem thêm hội thoại"}
        </Button>
      )}
    </>
  );
}
