import { useEffect } from "react";
import { useShallow } from "zustand/react/shallow";
import { selectActive, selectIsStreaming, useChatStore } from "../stores/chat-store";

/**
 * Điều phối phiên chat cho container: đọc state và action từ `useChatStore`,
 * đọc localStorage sau khi mount, dừng stream khi rời trang.
 * Component con muốn đọc một phần state có thể dùng thẳng `useChatStore(selector)`.
 */
export function useChat() {
  useEffect(() => {
    const { persist } = useChatStore;
    if (!persist.hasHydrated()) void persist.rehydrate();
    return () => useChatStore.getState().stop();
  }, []);

  return useChatStore(
    useShallow((s) => {
      const active = selectActive(s);
      return {
        conversations: s.conversations,
        hydrated: s.hydrated,
        active,
        activeId: s.activeId,
        messages: active?.messages ?? EMPTY,
        isStreaming: selectIsStreaming(s),
        model: active?.model ?? s.draftModel,
        setModel: s.setModel,
        send: s.send,
        stop: s.stop,
        regenerate: s.regenerate,
        newChat: s.newChat,
        selectChat: s.selectChat,
        deleteChat: s.deleteChat,
      };
    }),
  );
}

const EMPTY: never[] = [];

export type ChatController = ReturnType<typeof useChat>;
