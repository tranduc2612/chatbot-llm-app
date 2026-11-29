import { sleep } from "~/lib/sleep";
import type { ChatService } from "./chat-service";

/*
  Mock LLM: giả lập phản hồi streaming từng token.
  Gõ "/error" trong tin nhắn để xem trạng thái lỗi.
*/
const MOCK_REPLIES = [
  `Đây là phản hồi mẫu từ **mock LLM**. Giao diện đã sẵn sàng để nối với API thật.

Một vài điểm bạn có thể thử:

1. Gửi tin nhắn dài với \`Shift + Enter\` để xuống dòng
2. Bấm **Dừng** trong lúc model đang trả lời
3. Tạo hội thoại mới từ sidebar

\`\`\`ts
const res = await fetch("/api/chat", {
  method: "POST",
  body: JSON.stringify({ messages }),
});
\`\`\``,
  `Câu hỏi hay. Tóm tắt nhanh:

- **Streaming** giúp người dùng thấy câu trả lời xuất hiện dần, giảm cảm giác chờ.
- **Lịch sử hội thoại** được lưu trong \`localStorage\` để tải lại trang không mất dữ liệu.
- **Markdown** được render đầy đủ: bảng, danh sách, khối code.

| Thành phần | Vai trò |
| --- | --- |
| Sidebar | Danh sách hội thoại |
| Composer | Ô nhập và nút gửi |
| MessageList | Hiển thị tin nhắn |`,
  `Mình chưa được nối với model thật, nên câu trả lời này chỉ để kiểm tra bố cục.

Khi tích hợp, hãy viết một \`ChatService\` mới trong \`app/features/chat/services/\` và trỏ \`chatService\` tới nó.`,
];

const THINKING_MS = 700;

export const mockChatService: ChatService = {
  async *streamReply({ messages, signal }) {
    const last = messages[messages.length - 1]?.content ?? "";
    await sleep(THINKING_MS, signal);

    if (last.includes("/error")) {
      throw new Error("Không kết nối được tới model. Vui lòng thử lại.");
    }

    const reply = MOCK_REPLIES[messages.length % MOCK_REPLIES.length];
    for (const token of reply.match(/\S+\s*|\s+/g) ?? [reply]) {
      await sleep(18 + Math.random() * 40, signal);
      yield token;
    }
  },
};
