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
  id: string;
  name: string;
  description: string;
}

export interface PromptSuggestion {
  title: string;
  prompt: string;
}
