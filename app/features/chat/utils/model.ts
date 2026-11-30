import type { ModelOption } from "../types";

/** Một phần tử của `GET /rag/models` (snake_case như backend). */
export interface ModelInfo {
  id: string;
  is_default: boolean;
}

function capitalize(text: string) {
  return text ? text[0].toUpperCase() + text.slice(1) : text;
}

/** `@cf/meta/llama-3.3-70b-instruct-fp8-fast` → name `llama-3.3-70b-instruct-fp8-fast`, description `Meta`. */
export function toModelOption({ id, is_default }: ModelInfo): ModelOption {
  const parts = id.replace(/^@[^/]+\//, "").split("/").filter(Boolean);
  const name = parts.at(-1) ?? id;
  const provider = parts.length > 1 ? capitalize(parts[0]) : "";
  return { id, name, description: provider, isDefault: is_default };
}

/**
 * Model đang chọn trong danh sách: `id` nếu còn hợp lệ, nếu không thì model mặc định
 * (gồm cả `DEFAULT_MODEL_ID` rỗng và id cũ đã bị backend gỡ).
 */
export function findModelOption(options: ModelOption[], id: string): ModelOption | undefined {
  return options.find((m) => m.id === id) ?? options.find((m) => m.isDefault) ?? options[0];
}

/** Giá trị gửi lên `/rag/ask`: chỉ gửi id có trong danh sách, còn lại để backend dùng model mặc định. */
export function modelForRequest(models: ModelInfo[], id: string): string | undefined {
  return models.some((m) => m.id === id) ? id : undefined;
}
