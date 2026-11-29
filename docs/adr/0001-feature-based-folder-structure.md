# ADR-0001: Tổ chức thư mục theo feature

**Status:** Accepted
**Date:** 2026-11-29

## Context

Bản dựng đầu tiên gom mọi thứ của chat vào `app/components/chat/` (6 file lớn), logic stream nằm chung với state trong `app/hooks/use-chat.ts`, và mock LLM nằm trong `app/lib/`. Cách này nhanh nhưng:

- Component lớn khó đọc, khó tái sử dụng (vd. nút "Chép" bị viết lặp 2 lần).
- UI gọi thẳng mock, nên khi nối API thật phải sửa nhiều chỗ.
- `lib/` và `hooks/` lẫn lộn code dùng chung với code chỉ dành cho chat.

Dự án sẽ còn thêm tính năng (đăng nhập, cài đặt, upload tệp...), nên cần cấu trúc mở rộng được.

## Decision

Tổ chức theo **feature**: code dùng chung nằm ở cấp `app/`, mỗi tính năng là một thư mục tự chứa trong `app/features/<tên>/` và chỉ lộ ra ngoài qua `index.ts`.

```
app/
├─ root.tsx, routes.ts, app.css
├─ routes/                 # Route mỏng: meta + render component của feature
│  └─ home.tsx
├─ components/ui/          # UI primitives dùng chung, không biết gì về chat
│  ├─ button.tsx, icon-button.tsx, copy-button.tsx
│  ├─ avatar.tsx, kbd.tsx, skeleton.tsx
│  └─ index.ts
├─ hooks/                  # Hook dùng chung, không phụ thuộc feature
│  ├─ use-copy-to-clipboard.ts
│  ├─ use-click-outside.ts, use-hotkey.ts, use-autosize-textarea.ts
├─ lib/                    # Hàm thuần: cn, createId, sleep, preset motion
└─ features/chat/
   ├─ index.ts             # Public API của feature
   ├─ types.ts
   ├─ constants/           # models, gợi ý, storage key
   ├─ utils/               # Hàm thuần: tạo/chuẩn hóa hội thoại, nhóm theo ngày
   ├─ services/            # ChatService (interface) + mock implementation
   ├─ stores/              # chat-store (zustand + persist localStorage)
   ├─ hooks/               # use-chat (đọc store cho container), use-auto-scroll
   └─ components/
      ├─ chat-page.tsx     # Container: nối useChat vào các component trình bày
      ├─ sidebar/          # sidebar, brand, new-chat-button, conversation-list/item, user-card
      ├─ header/           # chat-header, model-picker
      ├─ messages/         # message-list/item, user-/assistant-message, actions, error, skeleton
      ├─ composer/         # composer, send-button
      ├─ empty-state/      # empty-state, suggestion-card
      └─ markdown/         # markdown, markdown-components, code-block
```

### Quy ước

| Quy ước | Nội dung |
| --- | --- |
| Tên file | `kebab-case.tsx`, mỗi file một component chính, export có tên (không `default`, trừ route) |
| Import | Dùng alias `~/` cho code dùng chung; trong feature dùng đường dẫn tương đối |
| Ranh giới | Ngoài feature chỉ import từ `~/features/chat`; `components/ui`, `hooks`, `lib` không được import từ `features/` |
| Container và trình bày | Chỉ `chat-page.tsx` gọi `useChat`; các component con nhận dữ liệu qua props |
| Phụ thuộc chiều một | `components → hooks → services/utils → types/constants` |
| Class Tailwind | Ghép class bằng `cn()` để override được qua `className` |

## Options Considered

### Option A: Theo loại file (`components/`, `hooks/`, `services/` ở cấp gốc)

| Dimension | Assessment |
| --- | --- |
| Complexity | Thấp |
| Scalability | Kém: mỗi thư mục phình to khi thêm tính năng |
| Team familiarity | Cao |

**Pros:** Quen thuộc, ít cấp thư mục.
**Cons:** Code một tính năng rải khắp nơi; khó xóa hoặc tách một tính năng.

### Option B: Theo feature (đã chọn)

| Dimension | Assessment |
| --- | --- |
| Complexity | Trung bình |
| Scalability | Tốt: thêm feature là thêm thư mục |
| Team familiarity | Trung bình, phổ biến trong dự án React vừa và lớn |

**Pros:** Code liên quan nằm cạnh nhau; ranh giới rõ qua `index.ts`; dễ đổi service.
**Cons:** Nhiều file nhỏ hơn; cần giữ kỷ luật về hướng import.

## Trade-off Analysis

Với một feature duy nhất, Option A đủ dùng. Nhưng chat sẽ cần thêm tính năng (auth, settings, tệp đính kèm), và lợi ích lớn nhất của Option B là tầng `services/`: UI chỉ phụ thuộc interface `ChatService`, nên nối API thật không phải sửa component nào.

## Consequences

- **Dễ hơn:** thay mock bằng API thật (viết `ChatService` mới, đổi export trong `services/chat-service.ts`); tái sử dụng UI primitives; test hàm thuần trong `utils/`.
- **Khó hơn:** số file tăng; cần nhớ quy ước ranh giới import.
- **Cần xem lại:** khi có feature thứ hai, cân nhắc thêm ESLint `import/no-restricted-paths` để tự động chặn import sai ranh giới.

## Action Items

1. [x] Tách UI primitives, hooks và lib dùng chung
2. [x] Chuyển chat sang `app/features/chat` với public API
3. [x] Tạo `ChatService` interface, mock là một implementation
4. [ ] Viết `ChatService` gọi API thật (route action + Anthropic SDK, stream qua `ReadableStream`)
5. [ ] Thêm unit test cho `utils/` và `hooks/use-chat`
