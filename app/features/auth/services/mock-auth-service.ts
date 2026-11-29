import { createId } from "~/lib/id";
import { sleep } from "~/lib/sleep";
import { SESSION_STORAGE_KEY, USERS_STORAGE_KEY } from "../constants";
import type { User } from "../types";
import type { AuthService } from "./auth-service";

/*
  Auth giả lập bằng localStorage, CHỈ để dựng giao diện.
  - Không lưu mật khẩu và không kiểm tra mật khẩu: đăng nhập thành công nếu email đã đăng ký.
  - Thử lỗi: đăng ký lại một email đã có, hoặc đăng nhập bằng email chưa đăng ký.
*/
const NETWORK_DELAY_MS = 700;

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

const readUsers = () => readJson<User[]>(USERS_STORAGE_KEY, []);
const saveSession = (user: User | null) => localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(user));
const normalizeEmail = (email: string) => email.trim().toLowerCase();

export const mockAuthService: AuthService = {
  async login({ email }) {
    await sleep(NETWORK_DELAY_MS);
    const user = readUsers().find((u) => u.email === normalizeEmail(email));
    if (!user) throw new Error("Email hoặc mật khẩu không đúng.");
    saveSession(user);
    return user;
  },

  async register({ name, email }) {
    await sleep(NETWORK_DELAY_MS);
    const users = readUsers();
    const normalized = normalizeEmail(email);
    if (users.some((u) => u.email === normalized)) {
      throw new Error("Email này đã được đăng ký. Hãy đăng nhập.");
    }
    const user: User = { id: createId(), name: name.trim(), email: normalized };
    localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify([...users, user]));
    saveSession(user);
    return user;
  },

  async logout() {
    saveSession(null);
  },

  getCurrentUser() {
    return readJson<User | null>(SESSION_STORAGE_KEY, null);
  },
};
