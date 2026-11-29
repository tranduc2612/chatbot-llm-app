import type { ModelOption } from "../types";

export const MODELS: ModelOption[] = [
  { id: "claude-sonnet-5-5", name: "Sonnet 5.5", description: "Cân bằng tốc độ và chất lượng" },
  { id: "claude-opus-5-5", name: "Opus 5.5", description: "Suy luận sâu cho tác vụ khó" },
  { id: "claude-haiku-5-5", name: "Haiku 5.5", description: "Nhanh, phù hợp câu hỏi ngắn" },
];

export const DEFAULT_MODEL_ID = MODELS[0].id;

export function findModel(id: string) {
  return MODELS.find((m) => m.id === id) ?? MODELS[0];
}
