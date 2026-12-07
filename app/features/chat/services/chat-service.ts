import { MutationObserver } from "@tanstack/react-query";
import { ApiError, apiFetch } from "~/lib/api-client";
import { getQueryClient } from "~/lib/query-client";
import { abortable, isAbortError, sleep } from "~/lib/sleep";
import { readSse } from "~/lib/sse";
import { CHAT_ENDPOINTS, MAX_QUESTION_LENGTH } from "../constants";
import { modelForRequest } from "../utils/model";
import {
  askMutationOptions,
  modelsQueryOptions,
  type AskRequest,
  type AskResponse,
  type SourceChunk,
} from "./chat-api";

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

/** Kiểm tra câu hỏi phía client (khớp ràng buộc `AskRequest` của backend). */
function validateQuestion(raw: string) {
  const question = raw.trim();
  if (!question) throw new Error("Chưa có câu hỏi để gửi.");
  if (question.length > MAX_QUESTION_LENGTH) {
    throw new Error(`Câu hỏi tối đa ${MAX_QUESTION_LENGTH} ký tự.`);
  }
  return question;
}

/** Sự kiện SSE của `POST /rag/ask` khi `stream: true`, theo thứ tự: start → sources → delta… → done | error. */
type AskStreamEvent =
  /** `conversation_id` có ngay cả với hội thoại mới, nhưng server chỉ lưu hội thoại khi stream kết thúc. */
  | { type: "start"; conversation_id: string; model: string; question: string }
  | { type: "sources"; sources: SourceChunk[] }
  | { type: "delta"; text: string }
  | { type: "done"; conversation_id: string; model: string; user_message_id: number; message_id: number }
  /** Lỗi LLM: server vẫn lưu lượt hỏi với status error. */
  | { type: "error"; message: string; conversation_id: string };

const ASK_STREAM_EVENTS = new Set<string>(["start", "sources", "delta", "done", "error"] satisfies AskStreamEvent["type"][]);

/**
 * POST /rag/ask với `stream: true`. Lỗi trước khi stream (400/401/404/422, JSON) → `ApiError`.
 * Hủy `signal` → ngắt kết nối, ném AbortError.
 */
async function* askStream(request: Omit<AskRequest, "stream">, signal?: AbortSignal): AsyncGenerator<AskStreamEvent> {
  const body: AskRequest = { question: request.question, stream: true };
  if (request.model) body.model = request.model;
  if (request.conversation_id) body.conversation_id = request.conversation_id;

  const res = await apiFetch(CHAT_ENDPOINTS.ask, {
    method: "POST",
    body,
    signal,
    headers: { Accept: "text/event-stream" },
  });
  if (!res.body) throw new Error("Trình duyệt không hỗ trợ đọc câu trả lời dạng stream.");

  for await (const { event, data } of readSse(res.body)) {
    if (!ASK_STREAM_EVENTS.has(event)) continue;
    let payload: unknown;
    try {
      payload = JSON.parse(data);
    } catch {
      continue; // sự kiện hỏng: bỏ qua thay vì làm hỏng cả câu trả lời
    }
    if (payload && typeof payload === "object") yield { ...payload, type: event } as AskStreamEvent;
  }
}

/**
 * Sau khi ngắt kết nối, server mới lưu phần đã sinh (status stopped). Chờ một chút rồi mới báo
 * `onSettled`, để câu hỏi tiếp theo (gửi kèm `conversation_id`) hay lệnh xóa không tới trước khi lưu xong.
 */
const STOP_SAVE_GRACE_MS = 800;

/**
 * Gọi POST /rag/ask với `stream: true` (Server-Sent Events): yield từng đoạn text ngay khi LLM sinh ra.
 * Server tự lấy lịch sử hội thoại làm ngữ cảnh và lưu lượt hỏi đáp khi stream kết thúc.
 *
 * Bấm dừng **có** hủy HTTP request: server phát hiện ngắt kết nối, ngừng gọi LLM và lưu phần
 * đã sinh với status stopped (cả với hội thoại mới: id đã có từ sự kiện `start`).
 */
export const streamingChatService: ChatService = {
  async *streamReply({ question: raw, conversationId, model: modelId, signal, onSettled }) {
    /** Id hội thoại server báo ở `start` (server chỉ lưu khi stream kết thúc). */
    let startedId: string | null = null;
    let settled = false;
    /** Đã hẹn báo `onSettled` sau khi dừng (chờ server lưu). */
    let deferred = false;
    const settle = (saved: SavedTurn | null) => {
      if (settled) return;
      settled = true;
      onSettled?.(saved);
    };

    try {
      const question = validateQuestion(raw);
      const model = await resolveModel(modelId);
      if (signal?.aborted) throw abortError();

      const events = askStream({ question, model, conversation_id: conversationId ?? undefined }, signal);
      for await (const ev of events) {
        switch (ev.type) {
          case "start":
            startedId = ev.conversation_id;
            break;
          case "delta":
            if (ev.text) yield ev.text;
            break;
          case "done":
            settle({ conversationId: ev.conversation_id });
            return;
          case "error":
            // Server vẫn lưu lượt lỗi
            settle({ conversationId: ev.conversation_id });
            throw new Error(ev.message || "Không tạo được câu trả lời, thử lại sau.");
        }
      }
      // Stream đóng mà không có done/error (server sập, proxy cắt...)
      throw new Error("Mất kết nối tới server khi đang nhận câu trả lời.");
    } catch (err) {
      if (signal?.aborted || isAbortError(err)) {
        if (startedId) {
          const saved = { conversationId: startedId };
          deferred = true;
          void sleep(STOP_SAVE_GRACE_MS).then(() => settle(saved));
        } else {
          settle(null);
        }
        throw abortError();
      }
      // Lỗi mạng giữa chừng: server cũng thấy ngắt kết nối và lưu phần đã sinh
      settle(startedId ? { conversationId: startedId } : null);
      throw friendlyError(err);
    } finally {
      // Caller dừng vòng lặp sớm (không qua signal): vẫn phải báo đúng một lần
      if (!deferred) settle(startedId ? { conversationId: startedId } : null);
    }
  },
};

/**
 * Bản không stream (POST /rag/ask, `stream: false`), giữ làm phương án dự phòng.
 * Gọi POST /rag/ask qua TanStack Query (mutation chạy trong QueryClient dùng chung,
 * nên trạng thái hiện trong mutation cache / devtools).
 * Server tự lấy lịch sử hội thoại làm ngữ cảnh và lưu lượt hỏi đáp; trả cả câu trả lời
 * trong một lần yield.
 *
 * Bấm dừng không hủy HTTP request: server không hủy được việc gọi LLM và vẫn lưu lượt đó,
 * nên request chạy tiếp để `onSettled` báo id hội thoại server vừa tạo.
 */
export const askChatService: ChatService = {
  async *streamReply({ question: raw, conversationId, model: modelId, signal, onSettled }) {
    let request: Promise<AskResponse>;
    try {
      const question = validateQuestion(raw);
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

export const chatService: ChatService = streamingChatService;
