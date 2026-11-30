import { useQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { useSearchParams } from "react-router";
import { documentsQueryOptions } from "../services/documents-api";
import { DOCUMENTS_PAGE_SIZE } from "../constants";
import { parsePage } from "../utils/format";

const SEARCH_DEBOUNCE_MS = 300;

/**
 * Danh sách tài liệu, trang và từ khóa lưu trên URL (`?page=2&q=abc`) để tải lại / chia sẻ link vẫn giữ.
 * Ô tìm kiếm cập nhật URL sau 300ms ngừng gõ.
 */
export function useDocuments() {
  const [searchParams, setSearchParams] = useSearchParams();
  const page = parsePage(searchParams.get("page"));
  const search = searchParams.get("q")?.trim() ?? "";
  const [searchInput, setSearchInput] = useState(search);

  // Đổi URL từ bên ngoài (back/forward) → đồng bộ lại ô tìm kiếm
  useEffect(() => setSearchInput(search), [search]);

  useEffect(() => {
    const next = searchInput.trim();
    if (next === search) return;
    const timer = setTimeout(() => {
      setSearchParams(next ? { q: next } : {}, { replace: true }); // từ khóa mới → về trang 1
    }, SEARCH_DEBOUNCE_MS);
    return () => clearTimeout(timer);
  }, [searchInput, search, setSearchParams]);

  const query = useQuery(documentsQueryOptions({ page, search }));
  const total = query.data?.total ?? 0;
  const pageCount = Math.max(1, Math.ceil(total / DOCUMENTS_PAGE_SIZE));

  const goToPage = (next: number) => {
    const params = new URLSearchParams(searchParams);
    if (next <= 1) params.delete("page");
    else params.set("page", String(next));
    setSearchParams(params);
  };

  return {
    page,
    pageCount,
    pageSize: DOCUMENTS_PAGE_SIZE,
    total,
    search,
    searchInput,
    setSearchInput,
    goToPage,
    items: query.data?.items ?? [],
    isPending: query.isPending,
    isFetching: query.isFetching,
    error: query.error,
    refetch: query.refetch,
  };
}
