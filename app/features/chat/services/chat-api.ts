import { mutationOptions, queryOptions } from "@tanstack/react-query";
import { apiRequest } from "~/lib/api-client";
import { CHAT_ENDPOINTS } from "../constants";
import type { ModelInfo } from "../utils/model";

export type { ModelInfo } from "../utils/model";

export interface AskRequest {
  question: string;
  /** Id trong `GET /rag/models`. Bỏ trống → model đang chọn của hội thoại → model mặc định. */
  model?: string;
  /** Hội thoại để hỏi tiếp (server tự lấy lịch sử làm ngữ cảnh). Bỏ trống → tạo hội thoại mới. */
  conversation_id?: string;
  /** true → server trả SSE (`text/event-stream`) thay vì JSON `AskResponse`. Mặc định false. */
  stream?: boolean;
}

export interface SourceChunk {
  document_id: string;
  filename: string;
  page: number | null;
  chunk_index: number;
  score: number;
  content: string;
}

export interface AskResponse {
  question: string;
  answer: string;
  sources: SourceChunk[];
  /** Model thực sự đã dùng. */
  model: string;
  timestamp: string;
  conversation_id: string;
  user_message_id: number;
  /** Id tin trả lời của AI. */
  message_id: number;
}

export interface AskVariables extends AskRequest {
  signal?: AbortSignal;
}

/** POST /rag/ask. Server lưu cả lượt hỏi đáp, kể cả khi LLM lỗi (502, `detail.conversation_id`). */
export function postAsk({ question, model, conversation_id, signal }: AskVariables) {
  const body: AskRequest = { question };
  if (model) body.model = model;
  if (conversation_id) body.conversation_id = conversation_id;
  return apiRequest<AskResponse>(CHAT_ENDPOINTS.ask, { method: "POST", body, signal });
}

/** GET /rag/models */
export function getModels(signal?: AbortSignal) {
  return apiRequest<ModelInfo[]>(CHAT_ENDPOINTS.models, { signal });
}

export const chatKeys = {
  all: ["chat"] as const,
  models: () => [...chatKeys.all, "models"] as const,
};

export const chatMutationKeys = {
  ask: [...chatKeys.all, "ask"] as const,
};

/** Danh sách model ít khi đổi (chỉ đổi khi backend sửa CF_MODELS) → cache lâu. */
export const modelsQueryOptions = () =>
  queryOptions({
    queryKey: chatKeys.models(),
    queryFn: ({ signal }) => getModels(signal),
    staleTime: 10 * 60_000,
  });

/** Dùng cho `useMutation(askMutationOptions())` hoặc `new MutationObserver(client, askMutationOptions())`. */
export const askMutationOptions = () =>
  mutationOptions<AskResponse, Error, AskVariables>({
    mutationKey: chatMutationKeys.ask,
    mutationFn: postAsk,
  });
