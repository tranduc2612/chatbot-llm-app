import { useEffect } from "react";
import { useShallow } from "zustand/react/shallow";
import { useSessionStore } from "../stores/session-store";

/**
 * Người dùng hiện tại phía client. `user` là null trong lần render trên server
 * và cho tới khi đọc xong storage (`ready`).
 */
export function useSession() {
  const session = useSessionStore(
    useShallow((s) => ({ user: s.user, ready: s.ready, logout: s.logout })),
  );

  useEffect(() => {
    useSessionStore.getState().load();
  }, []);

  return session;
}
