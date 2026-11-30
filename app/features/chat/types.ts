export type Role = "user" | "assistant";

/**
 * Vòng đời một tin nhắn assistant:
 * pending (chờ token đầu) → streaming → done | stopped | error
 */
export type MessageStatus = "pending" | "streaming" | "done" | "error" | "stopped";

export interface Message {
  id: string;
  role: Role;
  content: string;
  createdAt: number;
  status: MessageStatus;
  error?: string;
}

/** Trạng thái tải dữ liệu từ server. */
export type LoadStatus = "idle" | "loading" | "ready" | "error";

export interface Conversation {
  /** Id phía client, không đổi suốt vòng đời (hội thoại tải từ server: trùng `serverId`). */
  id: string;
  /** Id trên server; null khi hội thoại mới tạo và server chưa lưu lượt hỏi đầu tiên. */
  serverId: string | null;
  title: string;
  model: string;
  messages: Message[];
  updatedAt: number;
  /** Tải tin nhắn: "idle" = chưa tải; hội thoại mới tạo ở client luôn "ready". */
  messagesStatus: LoadStatus;
  messagesError?: string;
  /** Server còn tin cũ hơn tin đầu tiên đang có. */
  hasOlderMessages: boolean;
  /** Id (server) của tin cũ nhất đã tải, làm cursor `before` khi tải trang cũ hơn. */
  oldestMessageId: number | null;
  loadingOlder: boolean;
}

export interface ModelOption {
  /** Id gửi lên backend, vd. `@cf/qwen/qwen3.8-27b`. */
  id: string;
  /** Tên ngắn để hiển thị, vd. `qwen3.8-27b`. */
  name: string;
  /** Nhà cung cấp, vd. `Qwen`. */
  description: string;
  /** Model backend dùng khi request không chọn model. */
  isDefault: boolean;
}

export interface PromptSuggestion {
  title: string;
  prompt: string;
}
