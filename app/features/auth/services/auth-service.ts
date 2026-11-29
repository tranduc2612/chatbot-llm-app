import type { LoginValues, RegisterValues, User } from "../types";
import { mockAuthService } from "./mock-auth-service";

/**
 * Hợp đồng giữa UI và backend xác thực.
 * Nối backend thật: viết implementation mới (gọi API, nhận cookie phiên)
 * rồi đổi export `authService` bên dưới.
 */
export interface AuthService {
  /** Ném Error với message hiển thị được cho người dùng khi thất bại. */
  login(values: LoginValues): Promise<User>;
  register(values: Omit<RegisterValues, "confirmPassword">): Promise<User>;
  logout(): Promise<void>;
  getCurrentUser(): User | null;
}

export const authService: AuthService = mockAuthService;
