import { keepPreviousData, queryOptions } from "@tanstack/react-query";
import { apiRequest } from "~/lib/api-client";
import { DOCUMENTS_ENDPOINTS, DOCUMENTS_PAGE_SIZE } from "../constants";
import type { DocumentListParams, DocumentListResponse } from "../types";

/** GET /rag/documents */
export function getDocuments({ page, search }: DocumentListParams, signal?: AbortSignal) {
  const params = new URLSearchParams({
    skip: String((page - 1) * DOCUMENTS_PAGE_SIZE),
    limit: String(DOCUMENTS_PAGE_SIZE),
  });
  if (search) params.set("search", search);
  return apiRequest<DocumentListResponse>(`${DOCUMENTS_ENDPOINTS.list}?${params}`, { signal });
}

export const documentsKeys = {
  all: ["documents"] as const,
  list: (params: DocumentListParams) => [...documentsKeys.all, "list", params] as const,
};

export const documentsQueryOptions = (params: DocumentListParams) =>
  queryOptions({
    queryKey: documentsKeys.list(params),
    queryFn: ({ signal }) => getDocuments(params, signal),
    // Giữ trang cũ trong lúc tải trang mới / kết quả tìm kiếm mới, bảng không bị nháy
    placeholderData: keepPreviousData,
  });
