# CLAUDE.md

Context dự án cho Claude Code. Đọc file này trước khi sửa code.

## Tổng quan

**Lumen Chat**: giao diện chatbot LLM (kiểu ChatGPT/Claude) viết bằng React Router v8 (framework mode, SSR bật). Chat, lịch sử hội thoại và đăng nhập gọi backend FastAPI thật (repo `../ai-llm-api/backend`) qua TanStack Query; không còn mock. UI và comment code viết bằng **tiếng Việt** (`<html lang="vi">`).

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

- **Types** (`types.ts`): `Message { id, role, content, createdAt, status, error? }`, `Conversation { id, serverId, title, model, messages, updatedAt, messagesStatus, messagesError?, hasOlderMessages, oldestMessageId, loadingOlder }`, `LoadStatus = idle | loading | ready | error`. `id` là id phía client, **không đổi**; `serverId` = id trên server (null khi hội thoại mới tạo, server chưa lưu lượt đầu). Hội thoại tải từ server có `id === serverId`. Vòng đời message assistant: `pending → streaming → done | stopped | error`.
- **Lịch sử lưu trên server** (backend `ai-llm-api`, `api/route/conversation.py`), không còn localStorage. Không có API tạo hội thoại: `POST /rag/ask` không kèm `conversation_id` → server tạo hội thoại (tiêu đề = câu hỏi đầu, cắt 50 ký tự) và tự dùng N tin gần nhất làm ngữ cảnh.
- **Service chat** (`services/chat-service.ts`): `ChatService.streamReply({ question, conversationId, model, signal, onSettled }): AsyncIterable<string>`; ném `AbortError` khi signal hủy. `onSettled(saved | null)` gọi **đúng một lần** khi lượt đã được server lưu (hoặc chắc chắn không lưu gì). 404 → "Hội thoại không còn trên server". Export `chatService = streamingChatService`.
  - `streamingChatService` (mặc định): `POST /rag/ask` với `stream: true` (hàm nội bộ `askStream` dùng `apiFetch` + `readSse`, kiểu `AskStreamEvent`: `start {conversation_id, model, question}` → `sources {sources}` → `delta {text}`… → `done {conversation_id, model, user_message_id, message_id, …}` | `error {message, conversation_id}`; lỗi trước khi stream (400/401/404/422) là JSON → `ApiError`). Hội thoại mới có `conversation_id` ngay ở `start` nhưng server **chỉ lưu khi stream kết thúc**. Yield mỗi `delta.text`. `done`/`error` → `onSettled({ conversationId })` (lỗi LLM server vẫn lưu lượt lỗi); stream đóng mà thiếu `done`/`error` → lỗi "Mất kết nối". Bấm dừng **hủy fetch** → server lưu phần đã sinh với status `stopped`; `onSettled` (id từ sự kiện `start`) được hoãn `STOP_SAVE_GRACE_MS` = 800ms cho server kịp lưu, để câu hỏi tiếp theo / lệnh xóa không tới trước.
  - `askChatService` (dự phòng, `stream: false` → JSON): `POST /rag/ask` qua `MutationObserver`; bấm dừng **không** hủy request (dùng `abortable()`), `saved` lấy từ `AskResponse` hoặc `detail.conversation_id` của 502.
- **API** (`services/chat-api.ts`): `postAsk` → `POST /rag/ask` body `{ question, model?, conversation_id?, stream? }` (`stream` mặc định false) → `AskResponse { question, answer, sources, model, timestamp, conversation_id, user_message_id, message_id }`; model không hợp lệ → 400 `detail: { message, allowed_models }`. `getModels` → `GET /rag/models` → `ModelInfo[] { id, is_default }`, `modelsQueryOptions()` (cache 10 phút). Chạy mutation qua `getQueryClient()` (singleton phía client). Store gom token theo `requestAnimationFrame` trước khi set state.
- **API hội thoại** (`services/conversations-api.ts`, endpoint trong `CONVERSATION_ENDPOINTS`): `getConversations({ skip, limit })` → `{ total, items: ConversationInfo[] }` (mới nhất trước), `getConversationMessages(id, { before, limit })` → `{ items (cũ → mới), has_more }` (cursor `before` = id server nhỏ nhất), `patchConversation(id, { title?, model?, is_pinned? })`, `deleteConversation(id)` (xóa cứng, 204). Kiểu snake_case như backend. `services/conversation-service.ts`: `conversationService { list, messages, update, remove }` trả kiểu UI (`fromServerConversation`, `fromServerMessages`: bỏ tin `system`, tin assistant lỗi → `status: "error"` + `SAVED_ERROR_MESSAGE`). Datetime server có thể **thiếu múi giờ** (MySQL) → luôn đọc qua `parseServerDate` (coi là UTC). Cỡ trang: `CONVERSATIONS_PAGE_SIZE`, `MESSAGES_PAGE_SIZE` = 50.
- **SSE** (`~/lib/sse.ts`): `readSse(body)` → async generator `{ event, data }` (chịu được `\r\n`, mảnh bị cắt giữa dòng / giữa ký tự UTF-8).
- **HTTP** (`~/lib/api-client.ts`): `apiFetch` (trả `Response` khi ok, chưa đọc body — dùng cho stream) và `apiRequest` (parse JSON); base URL = `getApiBaseUrl()` từ env `API_BASE_URL` (xem mục Biến môi trường); gắn `Authorization: Bearer` (token ở `~/lib/auth-tokens.ts`), tự refresh khi 401; lỗi FastAPI (`detail`) → `ApiError` (giữ `detail`). Body: `body` (JSON), `form` (urlencoded) hoặc `formData` (multipart, không tự đặt Content-Type). Endpoint cần đăng nhập (401 khi thiếu token) và backend phải bật CORS cho `http://localhost:5173`.
- `QueryClientProvider` bọc app trong `root.tsx`.
- **Store** (`stores/chat-store.ts`, zustand, **không persist**): `conversations, activeId, draftModel, hydrated, userId, listStatus, listError, hasMoreConversations, notice` + action `send, stop, stopAll, regenerate, newChat, selectChat, deleteChat, setModel, switchUser, loadConversations, loadMoreConversations, loadMessages, loadOlderMessages, dismissNotice`.
  - `switchUser(id)` (gọi từ `useChat(userId)` khi `userId` đổi): dừng mọi câu trả lời, tăng `epoch` (kết quả async của user cũ bị bỏ qua), xóa state, `loadConversations()`. Lần tải đầu tự mở hội thoại gần nhất. `hydrated` = đã tải xong (hoặc lỗi) trang đầu.
  - `selectChat` tải tin nhắn nếu chưa tải (`messagesStatus`); chưa `ready` thì không cho gửi (composer `disabled`). `loadOlderMessages` chèn trang cũ vào đầu (MessageList tự giữ vị trí cuộn; `useAutoScroll` chỉ cuộn khi **tin cuối** đổi).
  - Mỗi hội thoại có `AbortController` riêng (map ngoài store): đổi hội thoại **không** dừng câu trả lời, nó về đúng hội thoại của nó; `stop()` chỉ dừng hội thoại đang mở (ngắt stream); `stopAll()` khi rời trang chat.
  - Hội thoại mới: lượt đầu đăng ký vào map `creating`; câu hỏi tiếp theo (vd. sau khi bấm dừng) **chờ** lượt đầu xong để biết `serverId`, tránh tạo hội thoại trùng. `onSettled` gắn `serverId`; nếu hội thoại đã bị xóa trong lúc đó → xóa luôn trên server.
  - `deleteChat`: xóa lạc quan, gọi DELETE; lỗi → hiện lại + `notice` (`SyncNotice` trên composer). `setModel`: đổi local + PATCH `model` (lỗi bỏ qua, câu hỏi sau vẫn gửi model). `regenerate`: hỏi lại câu cuối → server lưu thêm một lượt (không có API tạo lại).
  - Dữ liệu localStorage cũ (`llm-app:conversations[:<userId>]`) không còn được đọc và không được chuyển lên server (backend không có API import).
- **Models**: lấy từ backend qua `useModels(value)` (`hooks/use-models.ts`), không khai báo cứng. `DEFAULT_MODEL_ID = ""` = dùng model mặc định của backend. `utils/model.ts`: `toModelOption` (`@cf/qwen/qwen3.8-27b` → tên `qwen3.8-27b`, mô tả `Qwen`), `findModelOption` (id rỗng/không còn trong danh sách → model mặc định), `modelForRequest`. Trước khi gửi, service chỉ gửi `model` nếu id còn trong danh sách (hội thoại cũ lưu id đã bị gỡ → để backend dùng mặc định).
- **Components**: `sidebar/` (danh sách hội thoại nhóm theo ngày, trạng thái tải/lỗi/"Xem thêm", user-card), `notice/` (`SyncNotice`), `header/` (model-picker), `messages/` (+ `MessageListSkeleton`, `MessageListError`, nút "Tải tin nhắn cũ hơn"), `composer/`, `empty-state/` (gợi ý prompt), `markdown/` (code-block có nút chép).

## Feature auth

- Gọi backend thật (`../ai-llm-api/backend/api/route/auth.py`), endpoint trong `AUTH_ENDPOINTS`: `POST /auth/login` (OAuth2 password form x-www-form-urlencoded, trường `username` nhận **email hoặc username**) → `{ access_token, refresh_token }`; `POST /auth/register` (JSON `{ email, username, full_name, password }`, trả user, **không** trả token → service tự login ngay sau đó); `GET /auth/me`; `POST /auth/refresh`.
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
- **Tải lên**: `uploadDocument(file)` → `POST /rag/documents` multipart (trường `file`) → `{ document_id, filename, chunks }`; backend nhận `.pdf/.txt/.md` ≤ 10 MB (`UPLOAD_EXTENSIONS`, `UPLOAD_MAX_MB`, kiểm tra trước bằng `validateUploadFile`). `useDocumentUploads()` giữ hàng đợi `UploadItem[]`, gửi **lần lượt từng file**, xong mỗi file thì invalidate `documentsKeys.all`. Chọn bằng nút "Tải lên" hoặc kéo thả vào bảng (`UploadDropzone`); tiến trình ở `UploadList`.
- **Xóa**: `useDeleteDocument()` → `DELETE /rag/documents/{id}` (404 coi như đã xóa), xác nhận qua `ConfirmDialog` (`<dialog>` gốc). Xóa dòng cuối của trang > 1 → lùi một trang.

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

1. Hiển thị `sources` (sự kiện `sources` khi stream `/rag/ask` đang bị bỏ qua).
2. Trang hồ sơ / đổi mật khẩu (`PATCH /users/me`). Hội thoại: UI đổi tên, ghim (`PATCH /conversations/{id}` đã có), tìm kiếm (`?search=`), hiển thị `sources` đã lưu.
3. Unit test cho `features/chat/utils/` và store/hook chat.
4. ESLint `import/no-restricted-paths` để chặn import sai ranh giới feature.
5. Thay `README.md` template bằng README của dự án.
