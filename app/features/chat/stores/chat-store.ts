import { create } from "zustand";
import { persist, type PersistStorage } from "zustand/middleware";
import { isAbortError } from "~/lib/sleep";
import { CONVERSATIONS_STORAGE_KEY, DEFAULT_MODEL_ID } from "../constants";
import { chatService } from "../services/chat-service";
import type { Conversation, Message } from "../types";
import {
  createConversation,
  createMessage,
  isInFlight,
  normalizeStoredConversations,
  titleFromText,
} from "../utils/conversation";

interface ChatState {
  conversations: Conversation[];
  activeId: string | null;
  /** Model chọn cho hội thoại mới (chưa được tạo). */
  draftModel: string;
  /** Đã đọc xong localStorage. */
  hydrated: boolean;

  send: (text: string) => void;
  stop: () => void;
  regenerate: () => void;
  newChat: () => void;
  selectChat: (id: string) => void;
  deleteChat: (id: string) => void;
  setModel: (id: string) => void;
}

type PersistedState = Pick<ChatState, "conversations">;

/*
  Giữ nguyên định dạng cũ trong localStorage (mảng Conversation[]),
  nên dữ liệu đã lưu trước khi chuyển sang zustand vẫn đọc được.
*/
const conversationsStorage: PersistStorage<PersistedState> = {
  getItem: (key) => {
    try {
      const raw = localStorage.getItem(key);
      if (raw === null) return null;
      return { state: { conversations: normalizeStoredConversations(JSON.parse(raw)) }, version: 0 };
    } catch {
      return null; // dữ liệu hỏng: giữ giá trị mặc định
    }
  },
  setItem: (key, value) => localStorage.setItem(key, JSON.stringify(value.state.conversations)),
  removeItem: (key) => localStorage.removeItem(key),
};

/** AbortController của lượt stream hiện tại. Không phải state hiển thị nên để ngoài store. */
let abortController: AbortController | null = null;

export const selectActive = (s: ChatState) =>
  s.conversations.find((c) => c.id === s.activeId) ?? null;

export const selectIsStreaming = (s: ChatState) => !!selectActive(s)?.messages.some(isInFlight);

export const useChatStore = create<ChatState>()(
  persist(
    (set, get) => {
      const update = (id: string, fn: (c: Conversation) => Conversation) =>
        set((s) => ({ conversations: s.conversations.map((c) => (c.id === id ? fn(c) : c)) }));

      const updateMessage = (conversationId: string, messageId: string, fn: (m: Message) => Message) =>
        update(conversationId, (c) => ({
          ...c,
          updatedAt: Date.now(),
          messages: c.messages.map((m) => (m.id === messageId ? fn(m) : m)),
        }));

      const runAssistant = async (conversationId: string, history: Message[], modelId: string) => {
        const reply = createMessage("assistant", "", "pending");
        update(conversationId, (c) => ({ ...c, messages: [...history, reply] }));

        const controller = new AbortController();
        abortController = controller;
        const patch = (fn: (m: Message) => Message) => updateMessage(conversationId, reply.id, fn);

        /*
          Gom token: token mới vào `buffer`, mỗi khung hình (requestAnimationFrame) mới set() một lần.
          Giảm số lần render, parse markdown và ghi localStorage (persist) khi token về dồn dập.
        */
        let buffer = "";
        let frame: number | null = null;

        /** Lấy hết phần đang gom và hủy khung hình đã hẹn. */
        const takeBuffer = () => {
          if (frame !== null) cancelAnimationFrame(frame);
          frame = null;
          const chunk = buffer;
          buffer = "";
          return chunk;
        };

        const flush = () => {
          const chunk = takeBuffer();
          if (chunk) patch((m) => ({ ...m, status: "streaming", content: m.content + chunk }));
        };

        /** Kết thúc lượt stream: ghép nốt phần còn trong buffer cùng lúc với đổi trạng thái (một lần set). */
        const finish = (fields: Pick<Message, "status"> & Partial<Pick<Message, "error">>) => {
          const chunk = takeBuffer();
          patch((m) => ({ ...m, ...fields, content: m.content + chunk }));
        };

        try {
          const stream = chatService.streamReply({
            messages: history,
            model: modelId,
            signal: controller.signal,
          });
          for await (const token of stream) {
            buffer += token;
            frame ??= requestAnimationFrame(flush);
          }
          finish({ status: "done" });
        } catch (err) {
          if (isAbortError(err)) {
            finish({ status: "stopped" });
          } else {
            const error = err instanceof Error ? err.message : "Đã có lỗi xảy ra.";
            finish({ status: "error", error });
          }
        } finally {
          if (abortController === controller) abortController = null;
        }
      };

      return {
        conversations: [],
        activeId: null,
        draftModel: DEFAULT_MODEL_ID,
        hydrated: false,

        send: (text) => {
          const content = text.trim();
          const state = get();
          if (!content || selectIsStreaming(state)) return;

          const active = selectActive(state);
          const conversation = active ?? createConversation(state.draftModel);
          if (!active) {
            set((s) => ({ conversations: [conversation, ...s.conversations], activeId: conversation.id }));
          }

          const history = [...conversation.messages, createMessage("user", content)];
          const isFirst = conversation.messages.length === 0;

          update(conversation.id, (c) => ({
            ...c,
            title: isFirst ? titleFromText(content) : c.title,
            messages: history,
            updatedAt: Date.now(),
          }));
          // Đưa hội thoại vừa cập nhật lên đầu danh sách
          set((s) => ({ conversations: [...s.conversations].sort((a, b) => b.updatedAt - a.updatedAt) }));
          void runAssistant(conversation.id, history, conversation.model);
        },

        stop: () => abortController?.abort(),

        regenerate: () => {
          const state = get();
          const active = selectActive(state);
          if (!active || selectIsStreaming(state)) return;
          const lastUserIndex = active.messages.map((m) => m.role).lastIndexOf("user");
          if (lastUserIndex < 0) return;
          void runAssistant(active.id, active.messages.slice(0, lastUserIndex + 1), active.model);
        },

        newChat: () => {
          get().stop();
          set({ activeId: null });
        },

        selectChat: (id) => {
          get().stop();
          set({ activeId: id });
        },

        deleteChat: (id) => {
          if (id === get().activeId) get().newChat();
          set((s) => ({ conversations: s.conversations.filter((c) => c.id !== id) }));
        },

        setModel: (id) => {
          const active = selectActive(get());
          if (active) update(active.id, (c) => ({ ...c, model: id }));
          else set({ draftModel: id });
        },
      };
    },
    {
      name: CONVERSATIONS_STORAGE_KEY,
      storage: conversationsStorage,
      partialize: (s) => ({ conversations: s.conversations }),
      // SSR: không đọc storage lúc tạo store, gọi `rehydrate()` sau khi mount
      skipHydration: true,
      onRehydrateStorage: () => () => {
        // Sau khi đọc xong storage, mở hội thoại gần nhất
        useChatStore.setState((s) => ({
          hydrated: true,
          activeId: s.activeId ?? s.conversations[0]?.id ?? null,
        }));
      },
    },
  ),
);
