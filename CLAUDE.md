# CLAUDE.md

Context dự án cho Claude Code. Đọc file này trước khi sửa code.

## Tổng quan

**Lumen Chat**: giao diện chatbot LLM (kiểu ChatGPT/Claude) viết bằng React Router v8 (framework mode, SSR bật). Hiện **chưa nối backend thật**: cả chat lẫn đăng nhập đều chạy bằng mock trên trình duyệt (localStorage). UI và comment code viết bằng **tiếng Việt** (`<html lang="vi">`).

## Lệnh

```bash
npm run dev        # dev server, http://localhost:5173 (cũng có trong .claude/launch.json tên "dev")
npm run build      # build ra build/client + build/server
npm run start      # chạy bản build
npm run typecheck  # react-router typegen && tsc — chạy sau khi sửa code
```

Chưa có test, chưa có ESLint/Prettier. `README.md` vẫn là template mặc định của create-react-router.

## Stack

- React 19, React Router 8 (`@react-router/dev`, route config trong `app/routes.ts`), Vite 8
- TypeScript strict, `verbatimModuleSyntax` (dùng `import type` cho type), alias `~/*` → `app/*`
- Tailwind CSS v4 (cấu hình bằng `@theme` trong `app/app.css`, không có `tailwind.config`)
- zustand 5 (state), motion (animation, import từ `motion/react`), `@phosphor-icons/react` (icon)
- react-markdown + remark-gfm (render câu trả lời), clsx + tailwind-merge (qua `cn()`)
- Font Geist / Geist Mono (`@fontsource-variable`)

## Cấu trúc (feature-based, xem `docs/adr/0001-feature-based-folder-structure.md`)

```
app/
├─ root.tsx, routes.ts, app.css
├─ routes/            # Route mỏng: meta, clientAction, render component của feature
│  ├─ home.tsx        #   /          → ChatPage
│  ├─ login.tsx       #   /login     → LoginForm  (clientAction → handleLogin)
│  └─ register.tsx    #   /register  → RegisterForm (clientAction → handleRegister)
├─ layouts/auth-layout.tsx   # Layout chung cho /login, /register (layout() không thêm URL)
├─ components/
│  ├─ ui/             # Primitives dùng chung: Button, IconButton, CopyButton, Input, PasswordInput,
│  │                  #   Label, FormField, Avatar, Kbd, Skeleton (export qua ui/index.ts)
│  ├─ brand.tsx, ambient-backdrop.tsx
├─ hooks/             # use-autosize-textarea, use-click-outside, use-copy-to-clipboard, use-hotkey
├─ lib/               # cn, createId, sleep/isAbortError, preset motion (springs, fadeUp, EASE_OUT)
└─ features/
   ├─ chat/           # types, constants/, utils/, services/, stores/, hooks/, components/
   └─ auth/           # types, constants, actions.ts, utils/, services/, stores/, hooks/, components/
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
- **Service** (`services/chat-service.ts`): interface `ChatService.streamReply({ messages, model, signal }): AsyncIterable<string>`; phải ném `AbortError` khi signal hủy. Export `chatService = mockChatService`.
- **Mock** (`mock-chat-service.ts`): xoay vòng 3 câu trả lời mẫu, stream từng token. Gõ `/error` trong tin nhắn để thử trạng thái lỗi.
- **Store** (`stores/chat-store.ts`, zustand + `persist`): `conversations, activeId, draftModel, hydrated` + action `send, stop, regenerate, newChat, selectChat, deleteChat, setModel`. `AbortController` giữ ngoài store. Lưu localStorage key `llm-app:conversations` dưới dạng **mảng `Conversation[]` thô** (custom `PersistStorage`, giữ tương thích dữ liệu cũ; đọc qua `normalizeStoredConversations`). `skipHydration: true` → `useChat` gọi `persist.rehydrate()` sau khi mount (an toàn SSR).
- **Models** (`constants/models.ts`): `claude-sonnet-5-5` (mặc định), `claude-opus-5-5`, `claude-haiku-5-5`.
- **Components**: `sidebar/` (danh sách hội thoại nhóm theo ngày, user-card), `header/` (model-picker), `messages/`, `composer/`, `empty-state/` (gợi ý prompt), `markdown/` (code-block có nút chép).

## Feature auth

- Form dùng `<Form method="post">` + `clientAction` của route → `handleLogin` / `handleRegister` trong `actions.ts`: validate (`utils/validation.ts`, mật khẩu tối thiểu 8 ký tự) → gọi `authService` → `useSessionStore.setUser` → `redirect("/")`. Thất bại trả `AuthActionData { fieldErrors?, formError?, values? }` (không bao giờ trả lại mật khẩu).
- **Service**: interface `AuthService { login, register, logout, getCurrentUser }`, export `authService = mockAuthService`.
- **Mock**: lưu user ở `llm-app:mock-users`, phiên ở `llm-app:session`. **Không lưu/kiểm tra mật khẩu** — đăng nhập thành công nếu email đã đăng ký. Delay giả 700ms.
- **Session**: `useSessionStore` (zustand, không persist; đọc từ authService). `useSession()` gọi `load()` sau mount → `user` là `null` khi SSR và tới khi `ready`.
- Chưa có route guard: trang chat vẫn dùng được khi chưa đăng nhập.

## Giao diện / design tokens (`app/app.css`)

- Neutral: zinc. Accent: xanh cobalt `--color-accent-*` (oklch, hue 262) — đổi màu chủ đạo chỉ cần sửa các biến này.
- Bề mặt kính mờ: `.glass`, `.glass-soft`, `.glass-tint`; thêm `.scroll-thin`, `.skeleton`, `.stream-caret`, `.ambient-orb`, `.grain` (trong `@layer components`).
- Bo góc: control = `rounded-xl`; panel/thẻ/bubble = `rounded-2xl`/`rounded-3xl`.
- Variant tự định nghĩa: `touch:` (thiết bị không hover), `short:` (màn hình cao ≤ 520px). Có xử lý `prefers-reduced-motion` (CSS và `useReducedMotion`), dark mode theo `prefers-color-scheme`.

## SSR — lưu ý

SSR bật (`react-router.config.ts`). Mọi truy cập `localStorage` chỉ được chạy phía client: trong `useEffect`, `clientAction`, hoặc sau `rehydrate()`. Không đọc storage khi tạo store hay lúc render.

## Việc còn lại (roadmap)

1. Viết `ChatService` gọi API thật: route action server + Anthropic SDK, stream qua `ReadableStream`; rồi đổi export `chatService`. Không cần sửa component.
2. Viết `AuthService` thật (API + cookie phiên), đổi export `authService`; cân nhắc route guard.
3. Unit test cho `features/chat/utils/` và store/hook chat.
4. ESLint `import/no-restricted-paths` để chặn import sai ranh giới feature.
5. Thay `README.md` template bằng README của dự án.
