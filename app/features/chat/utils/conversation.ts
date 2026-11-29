import { createId } from "~/lib/id";
import type { Conversation, Message, Role } from "../types";

const TITLE_MAX = 42;

/** Lấy tiêu đề hội thoại từ tin nhắn đầu tiên. */
export function titleFromText(text: string) {
  const clean = text.replace(/\s+/g, " ").trim();
  if (!clean) return "Hội thoại mới";
  return clean.length > TITLE_MAX ? clean.slice(0, TITLE_MAX) + "..." : clean;
}

export function createConversation(model: string): Conversation {
  return { id: createId(), title: "Hội thoại mới", model, messages: [], updatedAt: Date.now() };
}

export function createMessage(role: Role, content = "", status: Message["status"] = "done"): Message {
  return { id: createId(), role, content, status, createdAt: Date.now() };
}

export function isInFlight(message: Message) {
  return message.status === "pending" || message.status === "streaming";
}

/** Tin nhắn đang stream dở khi tải lại trang coi như đã dừng. */
export function normalizeStoredConversations(raw: unknown): Conversation[] {
  if (!Array.isArray(raw)) return [];
  return (raw as Conversation[]).map((c) => ({
    ...c,
    messages: c.messages.map((m) => (isInFlight(m) ? { ...m, status: "stopped" } : m)),
  }));
}
