import { create } from "zustand";
import { abortable, isAbortError } from "~/lib/sleep";
import { DEFAULT_MODEL_ID, EMPTY_ANSWER_MESSAGE } from "../constants";
import { chatService, type SavedTurn } from "../services/chat-service";
import { conversationService } from "../services/conversation-service";
import type { Conversation, LoadStatus, Message } from "../types";
import { byUpdatedAtDesc, createConversation, createMessage, isInFlight, titleFromText } from "../utils/conversation";

interface ChatState {
  conversations: Conversation[];
  activeId: string | null;
  /** Model chọn cho hội thoại mới (chưa được tạo). */
  draftModel: string;
  /** Đã tải xong (hoặc tải lỗi) trang đầu danh sách hội thoại của user hiện tại. */
  hydrated: boolean;
  /** User đang sở hữu lịch sử trong store (null: chưa đăng nhập / đã đăng xuất). */
  userId: string | null;
  /** Tải danh sách hội thoại (trang đầu hoặc trang tiếp). */
  listStatus: LoadStatus;
  listError: string | null;
  /** Server còn hội thoại chưa tải. */
  hasMoreConversations: boolean;
  /** Lỗi đồng bộ không gắn với ô nào (xóa hội thoại, tải tin cũ hỏng...). */
  notice: string | null;

  send: (text: string) => void;
  /** Dừng câu trả lời của hội thoại đang mở (ngắt stream; server lưu phần đã sinh với status stopped). */
  stop: () => void;
  regenerate: () => void;
  newChat: () => void;
  selectChat: (id: string) => void;
  deleteChat: (id: string) => void;
  setModel: (id: string) => void;
  /** Đổi chủ lịch sử: dừng mọi câu trả lời, xóa state đang hiển thị, tải lịch sử của `userId` từ server. */
  switchUser: (userId: string | null) => void;
  /** Tải lại trang đầu danh sách hội thoại (lần đầu / thử lại khi lỗi). */
  loadConversations: () => Promise<void>;
  loadMoreConversations: () => Promise<void>;
  /** Tải trang tin nhắn mới nhất của hội thoại (bỏ qua nếu đã tải hoặc đang tải). */
  loadMessages: (id: string) => Promise<void>;
  loadOlderMessages: (id: string) => Promise<void>;
  dismissNotice: () => void;
  /** Dừng mọi câu trả lời đang chờ (rời trang chat, đổi tài khoản). */
  stopAll: () => void;
}

/*
  Không phải state hiển thị nên để ngoài store:
  - controllers: AbortController của câu trả lời đang chờ, theo id hội thoại (đổi hội thoại không dừng câu trả lời,
    nó vẫn về đúng hội thoại của nó).
  - creating: hội thoại mới mà server đang tạo (lượt đầu chưa được lưu, kể cả khi đã bấm dừng: server lưu phần
    đã sinh sau khi ngắt kết nối). Câu hỏi tiếp theo phải chờ để biết `serverId`, nếu không server sẽ tạo thêm
    một hội thoại khác.
  - epoch: tăng mỗi lần đổi user; kết quả async của user cũ bị bỏ qua.
*/
const controllers = new Map<string, AbortController>();
const creating = new Map<string, Promise<void>>();
let epoch = 0;

const errorMessage = (err: unknown, fallback = "Đã có lỗi xảy ra.") =>
  err instanceof Error && err.message ? err.message : fallback;

export const selectActive = (s: ChatState) =>
  s.conversations.find((c) => c.id === s.activeId) ?? null;

export const selectIsStreaming = (s: ChatState) => !!selectActive(s)?.messages.some(isInFlight);

export const useChatStore = create<ChatState>()((set, get) => {
  const find = (id: string) => get().conversations.find((c) => c.id === id);

  const update = (id: string, fn: (c: Conversation) => Conversation) =>
    set((s) => ({ conversations: s.conversations.map((c) => (c.id === id ? fn(c) : c)) }));

  const updateMessage = (conversationId: string, messageId: string, fn: (m: Message) => Message) =>
    update(conversationId, (c) => ({
      ...c,
      updatedAt: Date.now(),
      messages: c.messages.map((m) => (m.id === messageId ? fn(m) : m)),
    }));

  /** Server đã lưu lượt hỏi đáp: gắn id server cho hội thoại mới tạo ở client. */
  const markSaved = (localId: string, saved: SavedTurn, runEpoch: number) => {
    if (runEpoch !== epoch) return;
    const conversation = find(localId);
    if (!conversation) {
      // Người dùng xóa hội thoại trong lúc server đang tạo → xóa luôn bản trên server
      void conversationService.remove(saved.conversationId).catch(() => {});
      return;
    }
    if (!conversation.serverId) update(localId, (c) => ({ ...c, serverId: saved.conversationId }));
  };

  const runAssistant = async (conversationId: string, history: Message[]) => {
    const question = [...history].reverse().find((m) => m.role === "user")?.content ?? "";
    const reply = createMessage("assistant", "", "pending");
    update(conversationId, (c) => ({ ...c, messages: [...history, reply] }));

    const controller = new AbortController();
    controllers.get(conversationId)?.abort();
    controllers.set(conversationId, controller);
    const patch = (fn: (m: Message) => Message) => updateMessage(conversationId, reply.id, fn);
    const runEpoch = epoch;

    /*
      Gom token: token mới vào `buffer`, mỗi khung hình (requestAnimationFrame) mới set() một lần.
      Giảm số lần render và parse markdown khi token stream về dồn dập.
    */
    let buffer = "";
    let frame: number | null = null;
    /** Toàn bộ nội dung đã nhận, để biết câu trả lời có rỗng không. */
    let received = "";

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

    /** Kết thúc lượt: ghép nốt phần còn trong buffer cùng lúc với đổi trạng thái (một lần set). */
    const finish = (fields: Pick<Message, "status"> & Partial<Pick<Message, "error">>) => {
      const chunk = takeBuffer();
      patch((m) => ({ ...m, ...fields, content: m.content + chunk }));
    };

    try {
      // Lượt trước của hội thoại mới (đã bấm dừng) có thể đang được server tạo → chờ để hỏi tiếp đúng hội thoại
      const pending = creating.get(conversationId);
      if (pending) await abortable(pending, controller.signal);

      const conversation = find(conversationId);
      if (!conversation) return; // đã bị xóa

      let settleCreate: (() => void) | null = null;
      if (!conversation.serverId) {
        creating.set(conversationId, new Promise<void>((resolve) => (settleCreate = resolve)));
      }

      const stream = chatService.streamReply({
        question,
        conversationId: conversation.serverId,
        model: conversation.model,
        signal: controller.signal,
        onSettled: (saved) => {
          if (saved) markSaved(conversationId, saved, runEpoch);
          if (settleCreate) {
            creating.delete(conversationId);
            settleCreate();
          }
        },
      });
      for await (const token of stream) {
        received += token;
        buffer += token;
        frame ??= requestAnimationFrame(flush);
      }
      // Server trả lời "thành công" mà không có chữ nào → báo lỗi thay vì để bong bóng trống
      finish(received.trim() ? { status: "done" } : { status: "error", error: EMPTY_ANSWER_MESSAGE });
    } catch (err) {
      if (isAbortError(err)) finish({ status: "stopped" });
      else finish({ status: "error", error: errorMessage(err) });
    } finally {
      if (controllers.get(conversationId) === controller) controllers.delete(conversationId);
    }
  };

  return {
    conversations: [],
    activeId: null,
    draftModel: DEFAULT_MODEL_ID,
    hydrated: false,
    userId: null,
    listStatus: "idle",
    listError: null,
    hasMoreConversations: false,
    notice: null,

    send: (text) => {
      const content = text.trim();
      const state = get();
      if (!content || selectIsStreaming(state)) return;

      const active = selectActive(state);
      // Chưa tải xong tin nhắn cũ → chưa cho gửi (tránh lẫn thứ tự)
      if (active && active.messagesStatus !== "ready") return;
      const conversation = active ?? createConversation(state.draftModel);
      if (!active) {
        set((s) => ({ conversations: [conversation, ...s.conversations], activeId: conversation.id }));
      }

      const history = [...conversation.messages, createMessage("user", content)];
      const isFirst = conversation.messages.length === 0 && !conversation.serverId;

      update(conversation.id, (c) => ({
        ...c,
        title: isFirst ? titleFromText(content) : c.title,
        messages: history,
        updatedAt: Date.now(),
      }));
      // Đưa hội thoại vừa cập nhật lên đầu danh sách
      set((s) => ({ conversations: [...s.conversations].sort(byUpdatedAtDesc) }));
      void runAssistant(conversation.id, history);
    },

    stop: () => {
      const { activeId } = get();
      if (activeId) controllers.get(activeId)?.abort();
    },

    stopAll: () => {
      for (const controller of controllers.values()) controller.abort();
      controllers.clear();
    },

    regenerate: () => {
      const state = get();
      const active = selectActive(state);
      if (!active || selectIsStreaming(state)) return;
      const lastUserIndex = active.messages.map((m) => m.role).lastIndexOf("user");
      if (lastUserIndex < 0) return;
      // Server không có "tạo lại": hỏi lại câu cuối, server lưu thêm một lượt mới
      void runAssistant(active.id, active.messages.slice(0, lastUserIndex + 1));
    },

    newChat: () => set({ activeId: null }),

    selectChat: (id) => {
      set({ activeId: id });
      void get().loadMessages(id);
    },

    deleteChat: (id) => {
      const conversation = find(id);
      if (!conversation) return;
      controllers.get(id)?.abort();
      set((s) => ({
        conversations: s.conversations.filter((c) => c.id !== id),
        activeId: s.activeId === id ? null : s.activeId,
      }));
      // Chưa có serverId: nếu server đang tạo, `markSaved` sẽ xóa sau khi biết id
      if (!conversation.serverId) return;

      const runEpoch = epoch;
      conversationService.remove(conversation.serverId).catch((err: unknown) => {
        if (runEpoch !== epoch) return;
        // Xóa hỏng → hiện lại hội thoại
        set((s) => ({
          conversations: [...s.conversations, conversation].sort(byUpdatedAtDesc),
          notice: `Không xóa được "${conversation.title}": ${errorMessage(err)}`,
        }));
      });
    },

    setModel: (id) => {
      const active = selectActive(get());
      if (!active) {
        set({ draftModel: id });
        return;
      }
      update(active.id, (c) => ({ ...c, model: id }));
      // Lưu lựa chọn lên server. Lỗi thì bỏ qua: câu hỏi kế tiếp vẫn gửi kèm model này.
      if (active.serverId && id) {
        conversationService.update(active.serverId, { model: id }).catch(() => {});
      }
    },

    switchUser: (userId) => {
      const s = get();
      if (userId === s.userId && (s.hydrated || s.listStatus === "loading" || !userId)) return;
      s.stopAll();
      creating.clear();
      epoch++;
      set({
        conversations: [],
        activeId: null,
        draftModel: DEFAULT_MODEL_ID,
        hydrated: false,
        userId,
        listStatus: "idle",
        listError: null,
        hasMoreConversations: false,
        notice: null,
      });
      if (userId) void get().loadConversations();
    },

    loadConversations: async () => {
      if (!get().userId) return;
      const runEpoch = epoch;
      set({ listStatus: "loading", listError: null });
      try {
        const page = await conversationService.list(0);
        if (runEpoch !== epoch) return;
        const isFirstLoad = !get().hydrated;
        set((s) => {
          // Giữ hội thoại mới tạo ở client và tin nhắn đã tải của hội thoại đã có
          const known = new Map(s.conversations.map((c) => [c.serverId, c]));
          const drafts = s.conversations.filter((c) => !c.serverId);
          const loaded = page.items.map((c) => {
            const existing = known.get(c.serverId);
            return existing ? { ...existing, title: c.title } : c;
          });
          return {
            conversations: [...drafts, ...loaded].sort(byUpdatedAtDesc),
            hasMoreConversations: page.total > page.items.length,
            listStatus: "ready",
            hydrated: true,
          };
        });
        // Lần đầu: mở hội thoại gần nhất
        const { activeId, conversations } = get();
        if (isFirstLoad && !activeId && conversations[0]) get().selectChat(conversations[0].id);
      } catch (err) {
        if (runEpoch !== epoch) return;
        set({ listStatus: "error", listError: errorMessage(err), hydrated: true });
      }
    },

    loadMoreConversations: async () => {
      const s = get();
      if (!s.userId || s.listStatus === "loading" || !s.hasMoreConversations) return;
      const runEpoch = epoch;
      // Server sắp xếp mới nhất trước; hội thoại mới tạo trong phiên này cũng nằm ở đầu nên đếm cả vào skip
      const skip = s.conversations.filter((c) => c.serverId).length;
      set({ listStatus: "loading", listError: null });
      try {
        const page = await conversationService.list(skip);
        if (runEpoch !== epoch) return;
        set((st) => {
          const known = new Set(st.conversations.map((c) => c.serverId));
          const fresh = page.items.filter((c) => !known.has(c.serverId));
          return {
            conversations: [...st.conversations, ...fresh].sort(byUpdatedAtDesc),
            hasMoreConversations: page.total > skip + page.items.length,
            listStatus: "ready",
          };
        });
      } catch (err) {
        if (runEpoch !== epoch) return;
        set({ listStatus: "error", listError: errorMessage(err) });
      }
    },

    loadMessages: async (id) => {
      const conversation = find(id);
      if (!conversation?.serverId) return;
      if (conversation.messagesStatus === "loading" || conversation.messagesStatus === "ready") return;
      const runEpoch = epoch;
      update(id, (c) => ({ ...c, messagesStatus: "loading", messagesError: undefined }));
      try {
        const page = await conversationService.messages(conversation.serverId);
        if (runEpoch !== epoch) return;
        update(id, (c) => ({
          ...c,
          messages: page.items,
          hasOlderMessages: page.hasMore,
          oldestMessageId: page.oldestId,
          messagesStatus: "ready",
        }));
      } catch (err) {
        if (runEpoch !== epoch) return;
        update(id, (c) => ({ ...c, messagesStatus: "error", messagesError: errorMessage(err) }));
      }
    },

    loadOlderMessages: async (id) => {
      const conversation = find(id);
      if (!conversation?.serverId || !conversation.hasOlderMessages || conversation.loadingOlder) return;
      if (conversation.oldestMessageId === null) return;
      const runEpoch = epoch;
      update(id, (c) => ({ ...c, loadingOlder: true }));
      try {
        const page = await conversationService.messages(conversation.serverId, conversation.oldestMessageId);
        if (runEpoch !== epoch) return;
        update(id, (c) => ({
          ...c,
          messages: [...page.items, ...c.messages],
          hasOlderMessages: page.hasMore,
          oldestMessageId: page.oldestId ?? c.oldestMessageId,
          loadingOlder: false,
        }));
      } catch (err) {
        if (runEpoch !== epoch) return;
        update(id, (c) => ({ ...c, loadingOlder: false }));
        set({ notice: `Không tải được tin nhắn cũ hơn: ${errorMessage(err)}` });
      }
    },

    dismissNotice: () => set({ notice: null }),
  };
});
