import { MutationObserver } from "@tanstack/react-query";
import { getQueryClient } from "~/lib/query-client";
import { MAX_QUESTION_LENGTH } from "../constants";
import type { Message } from "../types";
import { askMutationOptions } from "./chat-api";

export interface StreamReplyParams {
  messages: Message[];
  model: string;
  signal?: AbortSignal;
}

/**
 * Hợp đồng giữa UI và backend LLM.
 * UI chỉ phụ thuộc interface này; đổi backend chỉ cần viết implementation mới
 * và đổi export `chatService` bên dưới.
 */
export interface ChatService {
  /** Trả về từng đoạn text của câu trả lời. Ném AbortError khi `signal` bị hủy. */
  streamReply(params: StreamReplyParams): AsyncIterable<string>;
}

/**
 * Gọi POST /rag/ask qua TanStack Query (mutation chạy trong QueryClient dùng chung,
 * nên trạng thái hiện trong mutation cache / devtools).
 * Backend chưa stream và chỉ nhận câu hỏi cuối, nên trả cả câu trả lời trong một lần yield.
 */
export const apiChatService: ChatService = {
  async *streamReply({ messages, signal }) {
    const lastUser = [...messages].reverse().find((m) => m.role === "user");
    const question = lastUser?.content.trim() ?? "";
    if (!question) throw new Error("Chưa có câu hỏi để gửi.");
    if (question.length > MAX_QUESTION_LENGTH) {
      throw new Error(`Câu hỏi tối đa ${MAX_QUESTION_LENGTH} ký tự.`);
    }

    const observer = new MutationObserver(getQueryClient(), askMutationOptions());
    const { answer } = await observer.mutate({ question, signal });
    yield answer;
  },
};

export const chatService: ChatService = apiChatService;
