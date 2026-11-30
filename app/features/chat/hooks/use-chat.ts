import { useEffect } from "react";
import { useShallow } from "zustand/react/shallow";
import { selectActive, selectIsStreaming, useChatStore } from "../stores/chat-store";

/**
 * Điều phối phiên chat cho container: đọc state và action từ `useChatStore`,
 * nạp lịch sử của `userId` (đổi tài khoản / đăng xuất thì nạp lại hoặc xóa), dừng stream khi rời trang.
 * Component con muốn đọc một phần state có thể dùng thẳng `useChatStore(selector)`.
 *
 * @param userId id user đang đăng nhập; null khi chưa biết hoặc đã đăng xuất.
 */
export function useChat(userId: string | null) {
  useEffect(() => {
    useChatStore.getState().switchUser(userId);
  }, [userId]);

  useEffect(() => () => useChatStore.getState().stop(), []);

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
