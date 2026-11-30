import { useMutation, useQueryClient } from "@tanstack/react-query";
import { deleteDocumentMutationOptions, documentsKeys } from "../services/documents-api";

/** Xóa một tài liệu; xong (kể cả lỗi) → làm mới danh sách. */
export function useDeleteDocument() {
  const queryClient = useQueryClient();
  return useMutation({
    ...deleteDocumentMutationOptions(),
    onSettled: () => queryClient.invalidateQueries({ queryKey: documentsKeys.all }),
  });
}
