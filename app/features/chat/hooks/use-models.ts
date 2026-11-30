import { useQuery } from "@tanstack/react-query";
import { useMemo } from "react";
import { modelsQueryOptions } from "../services/chat-api";
import { findModelOption, toModelOption } from "../utils/model";

/**
 * Danh sách model từ `GET /rag/models` và model đang chọn ứng với `value`
 * (`value` rỗng hoặc không còn hợp lệ → model mặc định của backend).
 */
export function useModels(value: string) {
  const query = useQuery(modelsQueryOptions());
  const options = useMemo(() => (query.data ?? []).map(toModelOption), [query.data]);
  const current = findModelOption(options, value);
  return { options, current, isPending: query.isPending, isError: query.isError, refetch: query.refetch };
}
