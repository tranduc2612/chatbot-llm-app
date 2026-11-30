import { isServer, QueryClient } from "@tanstack/react-query";

function makeQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: { staleTime: 60_000, retry: 1, refetchOnWindowFocus: false },
      // POST tới LLM tốn chi phí và không idempotent: không tự thử lại
      mutations: { retry: false },
    },
  });
}

let browserQueryClient: QueryClient | undefined;

/**
 * SSR: mỗi request một QueryClient mới (không rò dữ liệu giữa người dùng).
 * Trình duyệt: dùng chung một instance, để code ngoài React (store zustand) cũng truy cập được.
 */
export function getQueryClient() {
  if (isServer) return makeQueryClient();
  return (browserQueryClient ??= makeQueryClient());
}
