import { createId } from "~/lib/id";
import type { Conversation, Message, Role } from "../types";

/** Khớp `CHAT_TITLE_MAX_CHARS` mặc định của backend, để tiêu đề tạm trùng tiêu đề server tự đặt. */
const TITLE_MAX = 50;

/** Tiêu đề hội thoại từ câu hỏi đầu tiên (cùng cách cắt với `make_title` của backend). */
export function titleFromText(text: string) {
  const clean = text.replace(/\s+/g, " ").trim();
  if (!clean) return "Hội thoại mới";
  return clean.length > TITLE_MAX ? clean.slice(0, TITLE_MAX - 1).trimEnd() + "…" : clean;
}

/** Hội thoại mới chỉ có ở client; server tạo khi lượt hỏi đầu tiên được lưu. */
export function createConversation(model: string): Conversation {
  return {
    id: createId(),
    serverId: null,
    title: "Hội thoại mới",
    model,
    messages: [],
    updatedAt: Date.now(),
    messagesStatus: "ready",
    hasOlderMessages: false,
    oldestMessageId: null,
    loadingOlder: false,
  };
}

export function createMessage(role: Role, content = "", status: Message["status"] = "done"): Message {
  return { id: createId(), role, content, status, createdAt: Date.now() };
}

export function isInFlight(message: Message) {
  return message.status === "pending" || message.status === "streaming";
}

/** MySQL không lưu múi giờ → backend có thể trả datetime không hậu tố; giá trị luôn là UTC. */
export function parseServerDate(value: string) {
  const hasZone = /(?:Z|[+-]\d{2}:?\d{2})$/i.test(value);
  const time = Date.parse(hasZone ? value : `${value}Z`);
  return Number.isNaN(time) ? Date.now() : time;
}

export const byUpdatedAtDesc = (a: Conversation, b: Conversation) => b.updatedAt - a.updatedAt;
