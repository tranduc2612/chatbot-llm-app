import type { Message } from "../types";
import { mockChatService } from "./mock-chat-service";

export interface StreamReplyParams {
  messages: Message[];
  model: string;
  signal?: AbortSignal;
}

/**
 * Hợp đồng giữa UI và backend LLM.
 * UI chỉ phụ thuộc interface này, nên đổi từ mock sang API thật
 * chỉ cần viết một implementation mới và đổi export `chatService` bên dưới.
 */
export interface ChatService {
  /** Trả về từng đoạn text của câu trả lời. Ném AbortError khi `signal` bị hủy. */
  streamReply(params: StreamReplyParams): AsyncIterable<string>;
}

export const chatService: ChatService = mockChatService;
