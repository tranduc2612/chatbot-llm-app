import { useEffect, useRef } from "react";
import { Files, X } from "@phosphor-icons/react";
import { Link } from "react-router";
import { Brand } from "~/components/brand";
import { IconButton } from "~/components/ui";
import { ADMIN_ROUTES, isAdmin, type User } from "~/features/auth";
import { cn } from "~/lib/cn";
import type { Conversation, LoadStatus } from "../../types";
import { ConversationList } from "./conversation-list";
import { NewChatButton } from "./new-chat-button";
import { UserCard } from "./user-card";

interface SidebarProps {
  conversations: Conversation[];
  activeId: string | null;
  /** Chỉ có tác dụng dưới lg (1024px); từ lg trở lên sidebar luôn hiện. */
  open: boolean;
  /** Dưới lg: sidebar là ngăn kéo (modal); đóng thì ẩn khỏi Tab và trình đọc màn hình. */
  isDrawer: boolean;
  onClose: () => void;
  onNew: () => void;
  onSelect: (id: string) => void;
  onDelete: (id: string) => void;
  /** Trạng thái tải danh sách hội thoại từ server. */
  listStatus: LoadStatus;
  listError: string | null;
  hasMore: boolean;
  onRetry: () => void;
  onLoadMore: () => void;
  user: User | null;
  onLogout: () => void;
}

/** Panel kính nổi bên trái; trên mobile là ngăn kéo trượt ra. */
export function Sidebar({
  conversations,
  activeId,
  open,
  isDrawer,
  onClose,
  onNew,
  onSelect,
  onDelete,
  listStatus,
  listError,
  hasMore,
  onRetry,
  onLoadMore,
  user,
  onLogout,
}: SidebarProps) {
  const asideRef = useRef<HTMLElement>(null);
  const drawerOpen = isDrawer && open;

  // Mở ngăn kéo → focus vào nút đóng; đóng → trả focus về chỗ cũ (vd. nút "Mở sidebar").
  useEffect(() => {
    if (!drawerOpen) return;
    const previous = document.activeElement as HTMLElement | null;
    asideRef.current?.querySelector<HTMLElement>("button")?.focus();
    return () => {
      if (previous?.isConnected) previous.focus();
    };
  }, [drawerOpen]);

  // Nhấn Escape để đóng ngăn kéo
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  return (
    <>
      <div
        aria-hidden
        onClick={onClose}
        className={cn(
          "fixed inset-0 z-30 bg-zinc-950/30 backdrop-blur-sm transition-opacity lg:hidden",
          open ? "opacity-100" : "pointer-events-none opacity-0",
        )}
      />
      <aside
        ref={asideRef}
        // Ngăn kéo đang đóng (trượt ra ngoài màn hình) → không Tab tới được
        inert={isDrawer && !open}
        role={drawerOpen ? "dialog" : undefined}
        aria-modal={drawerOpen || undefined}
        aria-label={drawerOpen ? "Sidebar" : undefined}
        className={cn(
          "glass fixed inset-y-2 left-2 z-40 flex w-[min(18rem,calc(100vw-3rem))] flex-col rounded-3xl",
          "transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]",
          "lg:static lg:my-2 lg:ml-2 lg:w-72 lg:translate-x-0 xl:w-80",
          open ? "translate-x-0" : "-translate-x-[calc(100%+1rem)]",
        )}
      >
        <div className="flex h-16 shrink-0 items-center justify-between px-5 short:h-14">
          <Brand />
          <IconButton label="Đóng sidebar" size="sm" onClick={onClose} className="lg:hidden">
            <X size={18} />
          </IconButton>
        </div>

        <div className="px-3">
          <NewChatButton onClick={onNew} />
        </div>

        <nav aria-label="Lịch sử hội thoại" className="scroll-thin mt-5 min-h-0 flex-1 overflow-y-auto px-3 pb-4 short:mt-3">
          <ConversationList
            conversations={conversations}
            activeId={activeId}
            status={listStatus}
            error={listError}
            hasMore={hasMore}
            onSelect={onSelect}
            onDelete={onDelete}
            onRetry={onRetry}
            onLoadMore={onLoadMore}
          />
        </nav>

        <div className="shrink-0 border-t border-zinc-900/5 p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] dark:border-white/5">
          {isAdmin(user) && (
            <Link
              to={ADMIN_ROUTES.documents}
              className="mb-1 flex items-center gap-3 rounded-xl px-2.5 py-2 text-sm font-medium text-zinc-700 transition hover:bg-white/60 dark:text-zinc-300 dark:hover:bg-white/5"
            >
              <Files size={18} className="text-accent-600 dark:text-accent-400" />
              Quản lý tài liệu
            </Link>
          )}
          <UserCard user={user} onLogout={onLogout} />
        </div>
      </aside>
    </>
  );
}
