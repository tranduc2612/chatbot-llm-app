import { useCallback, useSyncExternalStore } from "react";

/**
 * `true` khi media query khớp. Theo dõi thay đổi (xoay màn hình, đổi kích thước cửa sổ).
 * Phía server luôn trả `serverFallback` (mặc định false) vì không có `window`.
 */
export function useMediaQuery(query: string, serverFallback = false): boolean {
  const subscribe = useCallback(
    (onChange: () => void) => {
      const mql = window.matchMedia(query);
      mql.addEventListener("change", onChange);
      return () => mql.removeEventListener("change", onChange);
    },
    [query],
  );
  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(query).matches,
    () => serverFallback,
  );
}
