import { useState } from "react";
import { AmbientBackdrop } from "~/components/ambient-backdrop";
import { useSession } from "~/features/auth";
import { useHotkey } from "~/hooks/use-hotkey";
import { useMediaQuery } from "~/hooks/use-media-query";
import { useChat } from "../hooks/use-chat";
import { Composer } from "./composer";
import { EmptyState } from "./empty-state";
import { ChatHeader } from "./header";
import { MessageList, MessageListError, MessageListSkeleton } from "./messages";
import { SyncNotice } from "./notice";
import { Sidebar } from "./sidebar";

/** Bố cục toàn trang chat: nối state từ useChat vào các component trình bày. */
export function ChatPage() {
  const session = useSession();
  // Lịch sử hội thoại lưu trên server, theo tài khoản đang đăng nhập
  const chat = useChat(session.ready ? (session.user?.id ?? null) : null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  // Dưới lg (1024px) sidebar là ngăn kéo phủ lên nội dung; từ lg trở lên luôn hiện bên cạnh.
  const isDrawer = !useMediaQuery("(min-width: 1024px)");
  const drawerOpen = isDrawer && sidebarOpen;

  const activeId = chat.activeId ?? "";

  useHotkey("mod+k", chat.newChat);

  const closeSidebarAfter =
    <A extends unknown[]>(fn: (...args: A) => void) =>
    (...args: A) => {
      fn(...args);
      setSidebarOpen(false);
    };

  return (
    <div className="relative isolate flex h-[100dvh] overflow-hidden">
      <AmbientBackdrop intensity="subtle" />
      <Sidebar
        conversations={chat.conversations}
        activeId={chat.activeId}
        open={sidebarOpen}
        isDrawer={isDrawer}
        onClose={() => setSidebarOpen(false)}
        onNew={closeSidebarAfter(chat.newChat)}
        onSelect={closeSidebarAfter(chat.selectChat)}
        onDelete={chat.deleteChat}
        listStatus={chat.listStatus}
        listError={chat.listError}
        hasMore={chat.hasMoreConversations}
        onRetry={chat.loadConversations}
        onLoadMore={chat.loadMoreConversations}
        user={session.user}
        onLogout={session.logout}
      />

      {/* Ngăn kéo đang mở → nội dung phía sau không Tab tới / không đọc được (như modal). */}
      <main inert={drawerOpen} className="flex min-w-0 flex-1 flex-col">
        <ChatHeader
          model={chat.model}
          onModelChange={chat.setModel}
          onOpenSidebar={() => setSidebarOpen(true)}
          onNewChat={chat.newChat}
        />

        {!chat.hydrated ? (
          <div className="flex-1" />
        ) : chat.messagesStatus === "idle" || chat.messagesStatus === "loading" ? (
          <MessageListSkeleton />
        ) : chat.messagesStatus === "error" && chat.active ? (
          <MessageListError error={chat.active.messagesError} onRetry={() => chat.loadMessages(activeId)} />
        ) : chat.messages.length === 0 ? (
          <EmptyState onPick={chat.send} />
        ) : (
          <MessageList
            messages={chat.messages}
            onRegenerate={chat.regenerate}
            hasOlder={chat.active?.hasOlderMessages}
            loadingOlder={chat.active?.loadingOlder}
            onLoadOlder={() => chat.loadOlderMessages(activeId)}
          />
        )}

        <div className="mx-auto w-full max-w-3xl shrink-0 px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:px-4 2xl:max-w-4xl">
          {chat.notice && <SyncNotice message={chat.notice} onDismiss={chat.dismissNotice} className="mb-2" />}
          <Composer
            onSend={chat.send}
            onStop={chat.stop}
            isStreaming={chat.isStreaming}
            disabled={chat.messagesStatus !== "ready"}
            focusKey={chat.activeId}
          />
          <p className="mt-2 text-center text-xs text-zinc-600 short:hidden dark:text-zinc-400">
            Câu trả lời do AI tạo ra và có thể chưa chính xác.
          </p>
        </div>
      </main>
    </div>
  );
}
