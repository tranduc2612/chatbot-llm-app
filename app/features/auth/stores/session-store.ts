import { create } from "zustand";
import { authService } from "../services/auth-service";
import type { User } from "../types";

interface SessionState {
  /** null khi chưa đăng nhập, khi render trên server và cho tới khi `ready`. */
  user: User | null;
  /** Đã đọc phiên từ storage (chỉ chạy phía client). */
  ready: boolean;
  /** Đọc lại phiên hiện tại từ authService. Gọi sau khi mount để an toàn với SSR. */
  load: () => void;
  setUser: (user: User | null) => void;
  logout: () => Promise<void>;
}

export const useSessionStore = create<SessionState>()((set) => ({
  user: null,
  ready: false,
  load: () => set({ user: authService.getCurrentUser(), ready: true }),
  setUser: (user) => set({ user, ready: true }),
  logout: async () => {
    await authService.logout();
    set({ user: null });
  },
}));
