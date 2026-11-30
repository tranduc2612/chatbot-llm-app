import { MutationObserver } from "@tanstack/react-query";
import { getQueryClient } from "~/lib/query-client";
import { CONVERSATIONS_PAGE_SIZE, DEFAULT_MODEL_ID, EMPTY_ANSWER_MESSAGE, MESSAGES_PAGE_SIZE } from "../constants";
import type { Conversation, Message, MessageStatus } from "../types";
import { parseServerDate } from "../utils/conversation";
import {
  conversationKeys,
  deleteConversationMutationOptions,
  getConversationMessages,
  getConversations,
  updateConversationMutationOptions,
  type ConversationInfo,
  type ConversationUpdate,
  type MessageInfo,
} from "./conversations-api";

/** Thông báo cho tin lỗi đã lưu (server chỉ lưu mô tả kỹ thuật bằng tiếng Anh). */
export const SAVED_ERROR_MESSAGE = "Không tạo được câu trả lời. Hãy thử lại.";

const STATUS_FROM_SERVER: Record<MessageInfo["status"], MessageStatus> = {
  completed: "done",
  error: "error",
  stopped: "stopped",
};

/** Bỏ tin `system`; câu hỏi của lượt lỗi vẫn hiện như tin thường. */
export function fromServerMessages(items: MessageInfo[]): Message[] {
  return items.flatMap((m): Message[] => {
    if (m.role === "system") return [];
    const createdAt = parseServerDate(m.created_at);
    if (m.role === "user") {
      return [{ id: String(m.id), role: "user", content: m.content, status: "done", createdAt }];
    }
    const saved = STATUS_FROM_SERVER[m.status] ?? "done";
    // Lượt "completed" nhưng rỗng (đã lưu trước khi backend chặn trường hợp này) → hiện như lỗi
    const empty = saved === "done" && !m.content.trim();
    const status: MessageStatus = empty ? "error" : saved;
    return [
      {
        id: String(m.id),
        role: "assistant",
        content: m.content,
        status,
        createdAt,
        ...(status === "error" && { error: empty ? EMPTY_ANSWER_MESSAGE : SAVED_ERROR_MESSAGE }),
      },
    ];
  });
}

/** Hội thoại trong danh sách của server, chưa tải tin nhắn. */
export function fromServerConversation(c: ConversationInfo): Conversation {
  return {
    id: c.id,
    serverId: c.id,
    title: c.title,
    model: c.model ?? DEFAULT_MODEL_ID,
    messages: [],
    updatedAt: parseServerDate(c.last_message_at),
    messagesStatus: "idle",
    hasOlderMessages: false,
    oldestMessageId: null,
    loadingOlder: false,
  };
}

export interface ConversationPage {
  items: Conversation[];
  total: number;
}

export interface MessagePage {
  /** Cũ → mới. */
  items: Message[];
  hasMore: boolean;
  /** Id server nhỏ nhất của trang (cursor cho trang cũ hơn); null nếu trang rỗng. */
  oldestId: number | null;
}

/**
 * Lịch sử hội thoại lưu trên server, trả về kiểu của UI.
 * Đọc qua `fetchQuery` (staleTime 0: luôn lấy mới), ghi qua `MutationObserver` — đều chạy trong QueryClient dùng chung.
 */
export const conversationService = {
  async list(skip = 0, limit = CONVERSATIONS_PAGE_SIZE): Promise<ConversationPage> {
    const data = await getQueryClient().fetchQuery({
      queryKey: conversationKeys.list({ skip, limit }),
      queryFn: ({ signal }) => getConversations({ skip, limit, signal }),
      staleTime: 0,
    });
    return { items: data.items.map(fromServerConversation), total: data.total };
  },

  async messages(serverId: string, before?: number): Promise<MessagePage> {
    const data = await getQueryClient().fetchQuery({
      queryKey: conversationKeys.messages(serverId, before),
      queryFn: ({ signal }) => getConversationMessages(serverId, { before, limit: MESSAGES_PAGE_SIZE, signal }),
      staleTime: 0,
    });
    return {
      items: fromServerMessages(data.items),
      hasMore: data.has_more,
      oldestId: data.items[0]?.id ?? null,
    };
  },

  async update(serverId: string, data: ConversationUpdate) {
    const observer = new MutationObserver(getQueryClient(), updateConversationMutationOptions());
    return observer.mutate({ id: serverId, data });
  },

  async remove(serverId: string) {
    const observer = new MutationObserver(getQueryClient(), deleteConversationMutationOptions());
    await observer.mutate(serverId);
  },
};
