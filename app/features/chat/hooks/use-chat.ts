import { useEffect } from "react";
import { useShallow } from "zustand/react/shallow";
import { selectActive, selectIsStreaming, useChatStore } from "../stores/chat-store";

/**
 * Điều phối phiên chat cho container: đọc state và action từ `useChatStore`,
 * tải lịch sử của `userId` từ server (đổi tài khoản / đăng xuất thì tải lại hoặc xóa),
 * dừng mọi câu trả lời đang chờ khi rời trang.
 * Component con muốn đọc một phần state có thể dùng thẳng `useChatStore(selector)`.
 *
 * @param userId id user đang đăng nhập; null khi chưa biết hoặc đã đăng xuất.
 */
export function useChat(userId: string | null) {
  useEffect(() => {
    useChatStore.getState().switchUser(userId);
  }, [userId]);

  useEffect(() => () => useChatStore.getState().stopAll(), []);

  return useChatStore(
    useShallow((s) => {
      const active = selectActive(s);
      return {
        conversations: s.conversations,
        hydrated: s.hydrated,
        listStatus: s.listStatus,
        listError: s.listError,
        hasMoreConversations: s.hasMoreConversations,
        notice: s.notice,
        active,
        activeId: s.activeId,
        messages: active?.messages ?? EMPTY,
        /** Hội thoại mới (chưa chọn) coi như đã sẵn sàng. */
        messagesStatus: active?.messagesStatus ?? "ready",
        isStreaming: selectIsStreaming(s),
        model: active?.model ?? s.draftModel,
        setModel: s.setModel,
        send: s.send,
        stop: s.stop,
        regenerate: s.regenerate,
        newChat: s.newChat,
        selectChat: s.selectChat,
        deleteChat: s.deleteChat,
        loadConversations: s.loadConversations,
        loadMoreConversations: s.loadMoreConversations,
        loadMessages: s.loadMessages,
        loadOlderMessages: s.loadOlderMessages,
        dismissNotice: s.dismissNotice,
      };
    }),
  );
}

const EMPTY: never[] = [];

export type ChatController = ReturnType<typeof useChat>;
