import { create } from "zustand";
import { onSessionExpired } from "~/lib/auth-tokens";
import { authService } from "../services/auth-service";
import type { User } from "../types";

interface SessionState {
  /** null khi chưa đăng nhập, khi render trên server và cho tới khi `ready`. */
  user: User | null;
  /** Đã đọc phiên phía client (bản lưu tạm). */
  ready: boolean;
  /**
   * Hiện ngay user từ bản lưu tạm, rồi hỏi lại backend (`/auth/me`) để xác nhận.
   * Gọi sau khi mount để an toàn với SSR.
   */
  load: () => void;
  setUser: (user: User | null) => void;
  logout: () => Promise<void>;
}

let verified = false;

export const useSessionStore = create<SessionState>()((set) => ({
  user: null,
  ready: false,
  load: () => {
    set({ user: authService.getCurrentUser(), ready: true });
    if (verified) return;
    verified = true;
    authService
      .fetchCurrentUser()
      .then((user) => set({ user }))
      .catch(() => {
        verified = false; // lỗi mạng: giữ bản lưu tạm, lần mount sau thử lại
      });
  },
  setUser: (user) => {
    verified = true;
    set({ user, ready: true });
  },
  logout: async () => {
    await authService.logout();
    set({ user: null });
  },
}));

// Refresh token hết hạn trong lúc gọi API → đăng xuất phía client
onSessionExpired(() => {
  authService.clearSession();
  useSessionStore.setState({ user: null });
});
