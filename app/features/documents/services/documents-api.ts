import { keepPreviousData, mutationOptions, queryOptions } from "@tanstack/react-query";
import { ApiError, apiRequest } from "~/lib/api-client";
import { DOCUMENTS_ENDPOINTS, DOCUMENTS_PAGE_SIZE } from "../constants";
import type { DocumentIngestResponse, DocumentListParams, DocumentListResponse } from "../types";

/** GET /rag/documents */
export function getDocuments({ page, search }: DocumentListParams, signal?: AbortSignal) {
  const params = new URLSearchParams({
    skip: String((page - 1) * DOCUMENTS_PAGE_SIZE),
    limit: String(DOCUMENTS_PAGE_SIZE),
  });
  if (search) params.set("search", search);
  return apiRequest<DocumentListResponse>(`${DOCUMENTS_ENDPOINTS.list}?${params}`, { signal });
}

/** POST /rag/documents (multipart, trường `file`) */
export function uploadDocument(file: File, signal?: AbortSignal) {
  const formData = new FormData();
  formData.append("file", file);
  return apiRequest<DocumentIngestResponse>(DOCUMENTS_ENDPOINTS.upload, { method: "POST", formData, signal });
}

/** DELETE /rag/documents/{id} */
export function deleteDocument(documentId: string) {
  return apiRequest<null>(DOCUMENTS_ENDPOINTS.detail(documentId), { method: "DELETE" });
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

export const documentsMutationKeys = {
  upload: [...documentsKeys.all, "upload"] as const,
  delete: [...documentsKeys.all, "delete"] as const,
};

export const uploadDocumentMutationOptions = () =>
  mutationOptions<DocumentIngestResponse, Error, { file: File; signal?: AbortSignal }>({
    mutationKey: documentsMutationKeys.upload,
    mutationFn: ({ file, signal }) => uploadDocument(file, signal),
  });

/** 404 (đã bị xóa ở nơi khác) cũng coi như xóa xong. */
export const deleteDocumentMutationOptions = () =>
  mutationOptions<null, Error, string>({
    mutationKey: documentsMutationKeys.delete,
    mutationFn: (id) =>
      deleteDocument(id).catch((err: unknown) => {
        if (err instanceof ApiError && err.status === 404) return null;
        throw err;
      }),
  });
