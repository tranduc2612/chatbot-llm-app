# CLAUDE.md

Context dự án cho Claude Code. Đọc file này trước khi sửa code.

## Tổng quan

**Lumen Chat**: giao diện chatbot LLM (kiểu ChatGPT/Claude) viết bằng React Router v8 (framework mode, SSR bật). Chat và đăng nhập gọi backend FastAPI thật (repo `../chatbot-ai-llm/backend`) qua TanStack Query; không còn mock. UI và comment code viết bằng **tiếng Việt** (`<html lang="vi">`).

## Lệnh

```bash
npm run dev        # dev server, http://localhost:5173 (cũng có trong .claude/launch.json tên "dev")
npm run build      # build ra build/client + build/server
npm run start      # chạy bản build (tự nạp .env nếu có)
npm run typecheck  # react-router typegen && tsc — chạy sau khi sửa code
```

Chưa có test, chưa có ESLint/Prettier. `README.md` vẫn là template mặc định của create-react-router.

## Stack

- React 19, React Router 8 (`@react-router/dev`, route config trong `app/routes.ts`), Vite 8
- TypeScript strict, `verbatimModuleSyntax` (dùng `import type` cho type), alias `~/*` → `app/*`
- Tailwind CSS v4 (cấu hình bằng `@theme` trong `app/app.css`, không có `tailwind.config`)
- zustand 5 (state), TanStack Query 5 (gọi API), motion (animation, import từ `motion/react`), `@phosphor-icons/react` (icon)
- react-markdown + remark-gfm (render câu trả lời), clsx + tailwind-merge (qua `cn()`)
- Font Geist / Geist Mono (`@fontsource-variable`)

## Cấu trúc (feature-based, xem `docs/adr/0001-feature-based-folder-structure.md`)

```
app/
├─ root.tsx, routes.ts, app.css
├─ routes/            # Route mỏng: meta, clientAction, render component của feature
│  ├─ home.tsx        #   /          → ChatPage
│  ├─ login.tsx       #   /login     → LoginForm  (clientAction → handleLogin)
│  ├─ register.tsx    #   /register  → RegisterForm (clientAction → handleRegister)
│  └─ admin-documents.tsx # /admin/documents → DocumentsPage (chỉ admin)
├─ layouts/
│  ├─ protected-layout.tsx  # Bọc trang cần đăng nhập (/): clientLoader → requireAuth
│  ├─ admin-layout.tsx      # Lồng trong protected-layout, bọc trang chỉ admin: clientLoader → requireAdmin
│  └─ auth-layout.tsx       # Bọc /login, /register: clientLoader → requireGuest (layout() không thêm URL)
├─ components/
│  ├─ ui/             # Primitives dùng chung: Button, IconButton, CopyButton, Input, PasswordInput,
│  │                  #   Label, FormField, Avatar, Kbd, Skeleton (export qua ui/index.ts)
│  ├─ brand.tsx, ambient-backdrop.tsx, page-loader.tsx (HydrateFallback của guard)
├─ hooks/             # use-autosize-textarea, use-click-outside, use-copy-to-clipboard, use-hotkey
├─ lib/               # cn, createId, sleep/isAbortError, preset motion, env (biến môi trường runtime), api-client (fetch + base URL + refresh token), auth-tokens, query-client
└─ features/
   ├─ chat/           # types, constants/, utils/, services/, stores/, hooks/, components/
   ├─ auth/           # types, constants, actions.ts, utils/, services/, stores/, hooks/, components/
   └─ documents/      # Trang quản trị tài liệu RAG (admin): types, constants, utils/, services/, hooks/, components/
```

### Quy ước bắt buộc

- File `kebab-case.tsx`, mỗi file một component chính, **named export** (chỉ route dùng `default`).
- Ngoài feature chỉ import qua `~/features/<tên>` (file `index.ts` là public API). Trong feature dùng đường dẫn tương đối.
- `components/ui`, `hooks`, `lib` **không được** import từ `features/`.
- Chiều phụ thuộc: `components → hooks → stores → services/utils → types/constants`.
- Chat: chỉ `chat-page.tsx` gọi `useChat()`; component con nhận props (hoặc đọc lát cắt nhỏ qua `useChatStore(selector)`).
- Ghép class bằng `cn()` để `className` override được.
- Feature chat được phép import từ `~/features/auth` (`useSession`, `User`, `AUTH_ROUTES`).

## Feature chat

- **Types** (`types.ts`): `Message { id, role, content, createdAt, status, error? }`, `Conversation { id, title, model, messages, updatedAt }`. Vòng đời message assistant: `pending → streaming → done | stopped | error`.
- **Service** (`services/chat-service.ts`): interface `ChatService.streamReply({ messages, model, signal }): AsyncIterable<string>`; phải ném `AbortError` khi signal hủy. Export `chatService = apiChatService`.
- **API** (`services/chat-api.ts`): `postAsk` → `POST {API_BASE_URL}/rag/ask` body `{ question, model? }` → `AskResponse { question, answer, sources, model, timestamp }` (`model` = model đã dùng; model không hợp lệ → 400 `detail: { message, allowed_models }`). `getModels` → `GET /rag/models` → `ModelInfo[] { id, is_default }` (thứ tự `CF_MODELS` của backend, model đầu là mặc định), `modelsQueryOptions()` (cache 10 phút). `askMutationOptions()` dùng cho `useMutation` hoặc `MutationObserver`. `apiChatService` chạy mutation qua `getQueryClient()` (singleton phía client), chỉ gửi câu hỏi user cuối kèm model của hội thoại (backend chưa nhận lịch sử, chưa stream → yield cả câu trả lời một lần).
- **HTTP** (`~/lib/api-client.ts`): base URL = `getApiBaseUrl()` từ env `API_BASE_URL` (xem mục Biến môi trường); gắn `Authorization: Bearer` (token ở `~/lib/auth-tokens.ts`), tự refresh khi 401; lỗi FastAPI (`detail`) → `ApiError`. Endpoint cần đăng nhập (401 khi thiếu token) và backend phải bật CORS cho `http://localhost:5173`.
- `QueryClientProvider` bọc app trong `root.tsx`.
- **Store** (`stores/chat-store.ts`, zustand + `persist`): `conversations, activeId, draftModel, hydrated, userId` + action `send, stop, regenerate, newChat, selectChat, deleteChat, setModel, switchUser`. `AbortController` giữ ngoài store. Lưu **riêng từng tài khoản** ở localStorage key `llm-app:conversations:<userId>` (`conversationsKey()`), dạng **mảng `Conversation[]` thô** (đọc qua `normalizeStoredConversations`). Custom `PersistStorage` bỏ qua `name` của persist, dùng biến `storageKey`; `storageKey = null` → không đọc/ghi. `switchUser(id)`: dừng stream → tắt storage → xóa state → trỏ sang key mới → `persist.rehydrate()`. Key cũ không hậu tố `llm-app:conversations` được chuyển cho user đầu tiên đăng nhập rồi xóa. `skipHydration: true`; `useChat(userId)` gọi `switchUser` khi `userId` đổi (chat-page truyền `session.user?.id` sau khi `ready`, null khi đăng xuất). Đây vẫn chỉ là tách trên trình duyệt, chưa lưu server.
- **Models**: lấy từ backend qua `useModels(value)` (`hooks/use-models.ts`), không khai báo cứng. `DEFAULT_MODEL_ID = ""` = dùng model mặc định của backend. `utils/model.ts`: `toModelOption` (`@cf/qwen/qwen3.8-27b` → tên `qwen3.8-27b`, mô tả `Qwen`), `findModelOption` (id rỗng/không còn trong danh sách → model mặc định), `modelForRequest`. Trước khi gửi, service chỉ gửi `model` nếu id còn trong danh sách (hội thoại cũ lưu id đã bị gỡ → để backend dùng mặc định).
- **Components**: `sidebar/` (danh sách hội thoại nhóm theo ngày, user-card), `header/` (model-picker), `messages/`, `composer/`, `empty-state/` (gợi ý prompt), `markdown/` (code-block có nút chép).

## Feature auth

- Gọi backend thật (`../chatbot-ai-llm/backend/api/route/auth.py`), endpoint trong `AUTH_ENDPOINTS`: `POST /auth/login` (OAuth2 password form x-www-form-urlencoded, trường `username` nhận **email hoặc username**) → `{ access_token, refresh_token }`; `POST /auth/register` (JSON `{ email, username, full_name, password }`, trả user, **không** trả token → service tự login ngay sau đó); `GET /auth/me`; `POST /auth/refresh`.
- Form dùng `<Form method="post">` + `clientAction` của route → `handleLogin` / `handleRegister` trong `actions.ts`: validate (`utils/validation.ts`, khớp ràng buộc backend: username 3–100 ký tự `[A-Za-z0-9_.-]`, mật khẩu 8–128) → gọi `authService` → `useSessionStore.setUser` → `redirect("/")`. Thất bại trả `AuthActionData { fieldErrors?, formError?, values? }` (không bao giờ trả lại mật khẩu). `AuthFieldError(field, message)` từ service (409 trùng email/username, 422 của Pydantic) được gắn vào đúng ô.
- Login form có ô `identifier` (email hoặc tên đăng nhập); register form có `name`, `username`, `email`, `password`, `confirmPassword`.
- **API** (`services/auth-api.ts`): `postLogin`, `postRegister`, `getMe` + `authKeys`, `meQueryOptions`, `loginMutationOptions`, `registerMutationOptions` (TanStack Query). Kiểu snake_case như backend; `toUser()` đổi sang `User { id, name (full_name ?? username), email, username, role }`.
- **Service** (`services/auth-service.ts`): `AuthService { login, register, logout, getCurrentUser, fetchCurrentUser, clearSession }`, export `authService = apiAuthService`. Mutation chạy qua `MutationObserver(getQueryClient())`, `/auth/me` qua `fetchQuery`.
- **Token** (`~/lib/auth-tokens.ts`): `llm-app:access-token`, `llm-app:refresh-token` trong localStorage. `apiRequest` gặp 401 → gọi `/auth/refresh` (gộp các request đồng thời) rồi thử lại một lần; refresh hỏng → `clearTokens()` + `notifySessionExpired()` → session store đặt `user = null`. Request `auth: false` (login/register) không gắn token, không refresh.
- **Session**: `useSessionStore` (zustand, không persist). `load()` hiện ngay user từ bản lưu tạm `llm-app:session`, rồi gọi `/auth/me` một lần để xác nhận (401 → xóa phiên; lỗi mạng → giữ bản tạm). `user` là `null` khi SSR và tới khi `ready`. Logout chỉ xóa phía client (backend không có endpoint logout).
- **Route guard** (`guards.ts`): token ở localStorage nên chỉ kiểm tra phía client, trong `clientLoader` của layout với `clientLoader.hydrate = true` (SSR render `HydrateFallback` = `PageLoader`). Có token = coi là đã đăng nhập (`hasStoredSession`), token hỏng bị phát hiện khi gọi API.
  - `requireAuth(request)`: chưa có token → `/login?redirectTo=<path+search>`. `requireGuest(request)`: đã có token → `redirectTarget(request)`.
  - `handleLogin`/`handleRegister` redirect về `redirectTarget(request)` (`?redirectTo=` được `<Form>` giữ trong URL action); `AuthTabs` giữ `search` khi đổi tab. `safeRedirect` chỉ nhận đường dẫn nội bộ (chặn `//host`, `https://...`).
  - `ProtectedLayout` theo dõi `useSession()`: user thành null **và** token đã bị xóa (đăng xuất / refresh hỏng) → về `/login`. Còn token mà chưa có user (lỗi mạng) thì ở lại, để không lặp redirect với `requireGuest`.
  - Thêm trang cần đăng nhập: đặt route vào trong `layout("layouts/protected-layout.tsx", [...])` ở `app/routes.ts`.
  - `requireAdmin(request)` (async): như `requireAuth`, rồi lấy role qua `fetchCurrentUser()` (cache `/auth/me`; lỗi mạng → bản lưu tạm); không phải admin → `/`. `isAdmin(user)`, đường dẫn trong `ADMIN_ROUTES`. `AdminLayout` cũng tự về `/` nếu user (sau `/auth/me`) không còn là admin. Trang chỉ admin: đặt trong `layout("layouts/admin-layout.tsx", [...])` (đã lồng trong protected-layout). Chỉ là chặn ở UI — backend vẫn trả 403.

## Feature documents (chỉ admin)

- `/admin/documents` → `DocumentsPage`; sidebar chat hiện link "Quản lý tài liệu" khi `isAdmin(user)`.
- **API** (`services/documents-api.ts`): `getDocuments({ page, search })` → `GET /rag/documents?skip&limit&search` → `{ total, items: DocumentInfo[] }` (`document_id, filename, chunks, pages, uploaded_by, uploaded_at`). `documentsQueryOptions` dùng `keepPreviousData`.
- `useDocuments()`: trang và từ khóa nằm trên URL (`?page=2&q=...`), ô tìm kiếm debounce 300ms, đổi từ khóa → về trang 1. Cỡ trang `DOCUMENTS_PAGE_SIZE = 20`.
- Backend còn có `POST /rag/documents` (upload) và `DELETE /rag/documents/{id}`, UI chưa dùng.


## Giao diện / design tokens (`app/app.css`)

- Neutral: zinc. Accent: xanh cobalt `--color-accent-*` (oklch, hue 262) — đổi màu chủ đạo chỉ cần sửa các biến này.
- Bề mặt kính mờ: `.glass`, `.glass-soft`, `.glass-tint`; thêm `.scroll-thin`, `.skeleton`, `.stream-caret`, `.ambient-orb`, `.grain` (trong `@layer components`).
- Bo góc: control = `rounded-xl`; panel/thẻ/bubble = `rounded-2xl`/`rounded-3xl`.
- Variant tự định nghĩa: `touch:` (thiết bị không hover), `short:` (màn hình cao ≤ 520px). Có xử lý `prefers-reduced-motion` (CSS và `useReducedMotion`), dark mode theo `prefers-color-scheme`.

## Biến môi trường

- Khai báo tập trung ở `app/lib/env.ts` (`ENV_SCHEMA`: mặc định + parse/validate); đọc bằng `getEnv()` ở cả server lẫn client. Hiện có `API_BASE_URL`, `APP_ENV`.
- Đọc **lúc chạy**: server đọc `process.env` → root loader (`root.tsx`) trả `env` → nhúng `window.__ENV` → client đọc. Đổi biến khi deploy chỉ cần restart, không cần build lại.
- Ưu tiên: `process.env.X` → `import.meta.env.VITE_X` (build-time) → mặc định. Giá trị sai (vd. URL hỏng) → ném lỗi rõ tên biến.
- Nguồn: `.env` (dev: `vite.config.ts` nạp vào `process.env`; `npm run start`: `node --env-file-if-exists=.env`), hoặc env của shell/Docker (ưu tiên hơn `.env`). Mẫu ở `.env.example`; `.env` bị gitignore/dockerignore.
- Mọi biến trong `ENV_SCHEMA` đều lộ ra trình duyệt — **không** đặt secret. Thêm biến: thêm vào `ENV_SCHEMA`, `BUILD_TIME_ENV`, `app/env.d.ts` (nếu có bản `VITE_`), `.env.example`.
- Docker: `docker run -p 3000:3000 -e API_BASE_URL=https://api.example.com/api/v1 -e APP_ENV=production <image>`.

## SSR — lưu ý

SSR bật (`react-router.config.ts`). Mọi truy cập `localStorage` chỉ được chạy phía client: trong `useEffect`, `clientAction`, hoặc sau `rehydrate()`. Không đọc storage khi tạo store hay lúc render.

## Việc còn lại (roadmap)

1. Stream câu trả lời khi backend hỗ trợ; hiển thị `sources` của `/rag/ask`.
2. Trang hồ sơ / đổi mật khẩu (`PATCH /users/me`); lưu hội thoại trên server (bảng conversations/messages + API, `/rag/ask` nhận `conversation_id`) thay cho localStorage.
3. Unit test cho `features/chat/utils/` và store/hook chat.
4. ESLint `import/no-restricted-paths` để chặn import sai ranh giới feature.
5. Thay `README.md` template bằng README của dự án.
