import { MutationObserver } from "@tanstack/react-query";
import { getQueryClient } from "~/lib/query-client";
import { MAX_QUESTION_LENGTH } from "../constants";
import type { Message } from "../types";
import { modelForRequest } from "../utils/model";
import { askMutationOptions, modelsQueryOptions } from "./chat-api";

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
 * Gửi kèm model của hội thoại. Backend chưa stream và chỉ nhận câu hỏi cuối,
 * nên trả cả câu trả lời trong một lần yield.
 */
export const apiChatService: ChatService = {
  async *streamReply(params) {
    const { messages, signal } = params;
    const lastUser = [...messages].reverse().find((m) => m.role === "user");
    const question = lastUser?.content.trim() ?? "";
    if (!question) throw new Error("Chưa có câu hỏi để gửi.");
    if (question.length > MAX_QUESTION_LENGTH) {
      throw new Error(`Câu hỏi tối đa ${MAX_QUESTION_LENGTH} ký tự.`);
    }

    const model = await resolveModel(params.model);
    const observer = new MutationObserver(getQueryClient(), askMutationOptions());
    const { answer } = await observer.mutate({ question, model, signal });
    yield answer;
  },
};

/**
 * Chỉ gửi model còn trong danh sách của backend (hội thoại cũ có thể lưu id đã bị gỡ → 400).
 * Không lấy được danh sách → để backend dùng model mặc định thay vì chặn câu hỏi.
 */
async function resolveModel(id: string): Promise<string | undefined> {
  if (!id) return undefined;
  try {
    const models = await getQueryClient().ensureQueryData(modelsQueryOptions());
    return modelForRequest(models, id);
  } catch {
    return undefined;
  }
}

export const chatService: ChatService = apiChatService;
