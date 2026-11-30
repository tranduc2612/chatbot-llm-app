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

export interface Conversation {
  id: string;
  title: string;
  model: string;
  messages: Message[];
  updatedAt: number;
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
