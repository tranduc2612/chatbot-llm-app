import { reactRouter } from "@react-router/dev/vite";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig, loadEnv } from "vite";

export default defineConfig(({ mode }) => {
  // Nạp mọi biến trong .env / .env.<mode> vào process.env (khi dev/build) để SSR đọc được
  // biến runtime không có tiền tố VITE_ (vd. API_BASE_URL). Biến đã có sẵn trong shell được ưu tiên.
  for (const [key, value] of Object.entries(loadEnv(mode, process.cwd(), ""))) {
    process.env[key] ??= value;
  }

  return {
    plugins: [tailwindcss(), reactRouter()],
    resolve: {
      tsconfigPaths: true,
    },
  };
});
