/**
 * Biến môi trường **công khai** (gửi xuống trình duyệt) — đọc lúc **chạy**, không phải lúc build.
 *
 * - Server (SSR): đọc `process.env` mỗi lần khởi động → đổi biến khi deploy (Docker `-e`,
 *   dashboard Render/Railway, k8s ConfigMap…) chỉ cần restart, **không cần build lại**.
 * - Root loader trả `getEnv()` → `root.tsx` nhúng vào `window.__ENV` → client đọc lại.
 * - Thứ tự ưu tiên mỗi biến: `process.env.<TÊN>` (runtime) → `import.meta.env.VITE_<TÊN>` (lúc build) → mặc định.
 *
 * ⚠️ Mọi thứ khai báo ở đây đều lộ ra trình duyệt: **không** đặt secret (API key, mật khẩu DB…) vào đây.
 *
 * Thêm biến mới: thêm một dòng vào `ENV_SCHEMA`, rồi ghi vào `.env.example`.
 */

type EnvSource = Record<string, string | undefined>;

interface EnvField<T> {
  /** Giá trị khi không có biến nào được đặt. */
  fallback: T;
  /** Chuyển chuỗi thô → giá trị; ném lỗi nếu không hợp lệ. */
  parse: (raw: string) => T;
}

const url = (fallback: string): EnvField<string> => ({
  fallback,
  parse: (raw) => {
    try {
      new URL(raw);
    } catch {
      throw new Error(`không phải URL hợp lệ: "${raw}"`);
    }
    return raw.replace(/\/+$/, ""); // bỏ dấu / ở cuối
  },
});

const string = (fallback: string): EnvField<string> => ({ fallback, parse: (raw) => raw });

const ENV_SCHEMA = {
  /** Base URL backend FastAPI, ví dụ `https://api.example.com/api/v1`. */
  API_BASE_URL: url("http://localhost:8000/api/v1"),
  /** Tên môi trường hiển thị/ghi log: `development`, `staging`, `production`… */
  APP_ENV: string(import.meta.env.MODE),
} satisfies Record<string, EnvField<unknown>>;

export type PublicEnv = {
  [K in keyof typeof ENV_SCHEMA]: (typeof ENV_SCHEMA)[K]["fallback"];
};

/** Giá trị nhúng sẵn lúc build (`VITE_*`). Phải viết tường minh để Vite thay thế tĩnh. */
const BUILD_TIME_ENV: EnvSource = {
  API_BASE_URL: import.meta.env.VITE_API_BASE_URL,
  APP_ENV: import.meta.env.VITE_APP_ENV,
};

function readEnv(runtime: EnvSource): PublicEnv {
  const result: Record<string, unknown> = {};
  for (const [key, field] of Object.entries(ENV_SCHEMA) as [string, EnvField<unknown>][]) {
    const raw = runtime[key]?.trim() || BUILD_TIME_ENV[key]?.trim();
    if (!raw) {
      result[key] = field.fallback;
      continue;
    }
    try {
      result[key] = field.parse(raw);
    } catch (err) {
      throw new Error(`Biến môi trường ${key} sai: ${(err as Error).message}`);
    }
  }
  return result as PublicEnv;
}

declare global {
  interface Window {
    __ENV?: PublicEnv;
  }
}

let serverEnv: PublicEnv | undefined;

/** Đọc env công khai. Dùng được cả server lẫn client. */
export function getEnv(): PublicEnv {
  if (typeof window !== "undefined") {
    return window.__ENV ?? (serverEnv ??= readEnv({}));
  }
  return (serverEnv ??= readEnv(globalThis.process?.env ?? {}));
}

/** Script gán `window.__ENV`, an toàn khi nhúng trong `<script>` (escape `<`). */
export function serializeEnvScript(env: PublicEnv) {
  return `window.__ENV=${JSON.stringify(env).replace(/</g, "\\u003c")};`;
}
