import { mutationOptions } from "@tanstack/react-query";
import { apiRequest } from "~/lib/api-client";
import { CHAT_ENDPOINTS } from "../constants";

export interface AskRequest {
  question: string;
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
  model: string;
  timestamp: string;
}

export interface AskVariables extends AskRequest {
  signal?: AbortSignal;
}

/** POST /rag/ask */
export function postAsk({ question, signal }: AskVariables) {
  return apiRequest<AskResponse>(CHAT_ENDPOINTS.ask, {
    method: "POST",
    body: { question } satisfies AskRequest,
    signal,
  });
}

export const chatMutationKeys = {
  ask: ["chat", "ask"] as const,
};

/** Dùng cho `useMutation(askMutationOptions())` hoặc `new MutationObserver(client, askMutationOptions())`. */
export const askMutationOptions = () =>
  mutationOptions<AskResponse, Error, AskVariables>({
    mutationKey: chatMutationKeys.ask,
    mutationFn: postAsk,
  });
