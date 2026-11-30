import { mutationOptions, queryOptions } from "@tanstack/react-query";
import { apiRequest } from "~/lib/api-client";
import { CHAT_ENDPOINTS } from "../constants";
import type { ModelInfo } from "../utils/model";

export type { ModelInfo } from "../utils/model";

export interface AskRequest {
  question: string;
  /** Id trong `GET /rag/models`. Bỏ trống → model mặc định của backend. */
  model?: string;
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
}

export interface AskVariables extends AskRequest {
  signal?: AbortSignal;
}

/** POST /rag/ask */
export function postAsk({ question, model, signal }: AskVariables) {
  return apiRequest<AskResponse>(CHAT_ENDPOINTS.ask, {
    method: "POST",
    body: (model ? { question, model } : { question }) satisfies AskRequest,
    signal,
  });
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
