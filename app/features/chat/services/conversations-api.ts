import { mutationOptions } from "@tanstack/react-query";
import { apiRequest } from "~/lib/api-client";
import { CONVERSATION_ENDPOINTS, CONVERSATIONS_PAGE_SIZE, MESSAGES_PAGE_SIZE } from "../constants";
import { chatKeys } from "./chat-api";
import type { SourceChunk } from "./chat-api";

/* Kiểu snake_case như backend (`schemas/chat.py`). Datetime là chuỗi ISO, có thể thiếu múi giờ. */

export interface ConversationInfo {
  id: string;
  title: string;
  /** Model đang chọn của hội thoại; null → model mặc định. */
  model: string | null;
  is_pinned: boolean;
  last_message_at: string;
  created_at: string;
  updated_at: string;
}

export interface ConversationListResponse {
  total: number;
  items: ConversationInfo[];
}

export type ServerMessageStatus = "completed" | "error" | "stopped";

export interface MessageInfo {
  id: number;
  role: "user" | "assistant" | "system";
  content: string;
  /** Model đã trả lời (chỉ tin của assistant). */
  model: string | null;
  /** Nguồn trích dẫn; `content` chỉ là đoạn trích ngắn. */
  sources: SourceChunk[] | null;
  status: ServerMessageStatus;
  error: string | null;
  prompt_tokens: number | null;
  completion_tokens: number | null;
  latency_ms: number | null;
  created_at: string;
}

export interface MessageListResponse {
  /** Cũ → mới. */
  items: MessageInfo[];
  /** Còn tin cũ hơn → gọi lại với `before` = id nhỏ nhất. */
  has_more: boolean;
}

/** Trường bỏ trống thì server giữ nguyên. */
export interface ConversationUpdate {
  title?: string;
  model?: string;
  is_pinned?: boolean;
}

export interface ListConversationsParams {
  skip?: number;
  limit?: number;
  search?: string;
  signal?: AbortSignal;
}

function withQuery(path: string, params: Record<string, string | number | undefined>) {
  const query = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== "") query.set(key, String(value));
  }
  const qs = query.toString();
  return qs ? `${path}?${qs}` : path;
}

/** GET /conversations — mới nhất trước (hội thoại ghim lên đầu). */
export function getConversations({ skip = 0, limit = CONVERSATIONS_PAGE_SIZE, search, signal }: ListConversationsParams = {}) {
  return apiRequest<ConversationListResponse>(
    withQuery(CONVERSATION_ENDPOINTS.list, { skip, limit, search: search?.trim() }),
    { signal },
  );
}

export interface ListMessagesParams {
  /** Chỉ lấy tin có id nhỏ hơn (trang cũ hơn). */
  before?: number;
  limit?: number;
  signal?: AbortSignal;
}

/** GET /conversations/{id}/messages — trang tin mới nhất (hoặc cũ hơn `before`). */
export function getConversationMessages(id: string, { before, limit = MESSAGES_PAGE_SIZE, signal }: ListMessagesParams = {}) {
  return apiRequest<MessageListResponse>(withQuery(CONVERSATION_ENDPOINTS.messages(id), { before, limit }), {
    signal,
  });
}

/** PATCH /conversations/{id} */
export function patchConversation(id: string, data: ConversationUpdate) {
  return apiRequest<ConversationInfo>(CONVERSATION_ENDPOINTS.detail(id), { method: "PATCH", body: data });
}

/** DELETE /conversations/{id} — xóa cứng cả tin nhắn. */
export function deleteConversation(id: string) {
  return apiRequest<null>(CONVERSATION_ENDPOINTS.detail(id), { method: "DELETE" });
}

export const conversationKeys = {
  all: [...chatKeys.all, "conversations"] as const,
  list: (params: { skip: number; limit: number; search?: string }) =>
    [...conversationKeys.all, "list", params] as const,
  messages: (id: string, before?: number) => [...conversationKeys.all, id, "messages", before ?? null] as const,
};

export const conversationMutationKeys = {
  update: [...conversationKeys.all, "update"] as const,
  remove: [...conversationKeys.all, "remove"] as const,
};

export const updateConversationMutationOptions = () =>
  mutationOptions<ConversationInfo, Error, { id: string; data: ConversationUpdate }>({
    mutationKey: conversationMutationKeys.update,
    mutationFn: ({ id, data }) => patchConversation(id, data),
  });

export const deleteConversationMutationOptions = () =>
  mutationOptions<null, Error, string>({
    mutationKey: conversationMutationKeys.remove,
    mutationFn: deleteConversation,
  });
