/**
 * Public API của feature chat.
 * Code bên ngoài feature (routes, feature khác) chỉ import từ file này.
 */
export { ChatPage } from "./components/chat-page";
export { useChat, type ChatController } from "./hooks/use-chat";
export { useChatStore } from "./stores/chat-store";
export { chatService, type ChatService, type StreamReplyParams } from "./services/chat-service";
export { MODELS, DEFAULT_MODEL_ID } from "./constants";
export type { Conversation, Message, MessageStatus, ModelOption, Role } from "./types";
