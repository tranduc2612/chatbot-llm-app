import { MutationObserver } from "@tanstack/react-query";
import { ApiError } from "~/lib/api-client";
import { getQueryClient } from "~/lib/query-client";
import { abortable } from "~/lib/sleep";
import { MAX_QUESTION_LENGTH } from "../constants";
import { modelForRequest } from "../utils/model";
import { askMutationOptions, modelsQueryOptions, type AskResponse } from "./chat-api";

/** Lượt hỏi đáp server đã lưu. */
export interface SavedTurn {
  conversationId: string;
}

export interface StreamReplyParams {
  question: string;
  /** Hội thoại trên server; null → server tạo hội thoại mới. */
  conversationId: string | null;
  model: string;
  signal?: AbortSignal;
  /**
   * Gọi đúng một lần khi request tới server kết thúc, kể cả sau khi `signal` đã hủy:
   * lượt đã được lưu ở hội thoại nào, hoặc null nếu server không lưu gì.
   */
  onSettled?: (saved: SavedTurn | null) => void;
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

const abortError = () => new DOMException("Aborted", "AbortError");

/** 502 của /rag/ask: server vẫn lưu lượt lỗi, `detail` có `conversation_id`. */
function savedTurnFromError(err: unknown): SavedTurn | null {
  if (!(err instanceof ApiError)) return null;
  const detail = err.detail;
  if (detail && typeof detail === "object" && "conversation_id" in detail && typeof detail.conversation_id === "string") {
    return { conversationId: detail.conversation_id };
  }
  return null;
}

function friendlyError(err: unknown) {
  if (err instanceof ApiError && err.status === 404) {
    return new Error("Hội thoại không còn trên server (có thể đã bị xóa).");
  }
  return err;
}

/**
 * Gọi POST /rag/ask qua TanStack Query (mutation chạy trong QueryClient dùng chung,
 * nên trạng thái hiện trong mutation cache / devtools).
 * Server tự lấy lịch sử hội thoại làm ngữ cảnh và lưu lượt hỏi đáp; chưa stream
 * nên trả cả câu trả lời trong một lần yield.
 *
 * Bấm dừng không hủy HTTP request: server không hủy được việc gọi LLM và vẫn lưu lượt đó,
 * nên request chạy tiếp để `onSettled` báo id hội thoại server vừa tạo.
 */
export const apiChatService: ChatService = {
  async *streamReply({ question: raw, conversationId, model: modelId, signal, onSettled }) {
    let request: Promise<AskResponse>;
    try {
      const question = raw.trim();
      if (!question) throw new Error("Chưa có câu hỏi để gửi.");
      if (question.length > MAX_QUESTION_LENGTH) {
        throw new Error(`Câu hỏi tối đa ${MAX_QUESTION_LENGTH} ký tự.`);
      }
      const model = await resolveModel(modelId);
      if (signal?.aborted) throw abortError();

      const observer = new MutationObserver(getQueryClient(), askMutationOptions());
      request = observer.mutate({ question, model, conversation_id: conversationId ?? undefined });
    } catch (err) {
      onSettled?.(null);
      throw err;
    }

    const tracked = request.then(
      (res) => {
        onSettled?.({ conversationId: res.conversation_id });
        return res;
      },
      (err: unknown) => {
        onSettled?.(savedTurnFromError(err));
        throw friendlyError(err);
      },
    );
    // Đã dừng thì không ai chờ `tracked` nữa: tránh unhandled rejection
    tracked.catch(() => {});

    const { answer } = await abortable(tracked, signal);
    yield answer;
  },
};

/**
 * Chỉ gửi model còn trong danh sách của backend (hội thoại cũ có thể lưu id đã bị gỡ → 400).
 * Không lấy được danh sách → để backend dùng model của hội thoại / mặc định thay vì chặn câu hỏi.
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
