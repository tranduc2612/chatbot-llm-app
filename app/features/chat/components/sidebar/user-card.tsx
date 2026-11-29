import { SignIn, SignOut } from "@phosphor-icons/react";
import { Link } from "react-router";
import { Avatar, IconButton } from "~/components/ui";
import { AUTH_ROUTES, type User } from "~/features/auth";

interface UserCardProps {
  user: User | null;
  onLogout: () => void;
}

export function UserCard({ user, onLogout }: UserCardProps) {
  if (!user) {
    return (
      <Link
        to={AUTH_ROUTES.login}
        className="flex items-center gap-3 rounded-xl px-2.5 py-2.5 text-sm font-medium transition hover:bg-white/60 dark:hover:bg-white/5"
      >
        <SignIn size={18} className="text-accent-600 dark:text-accent-400" />
        Đăng nhập để lưu hội thoại
      </Link>
    );
  }

  return (
    <div className="flex items-center gap-3 rounded-xl px-1.5 py-1">
      <Avatar name={user.name} />
      <div className="min-w-0 flex-1 text-sm">
        <p className="truncate font-medium">{user.name}</p>
        <p className="truncate text-xs text-zinc-500">{user.email}</p>
      </div>
      <IconButton label="Đăng xuất" size="sm" onClick={onLogout} className="text-zinc-500">
        <SignOut size={16} />
      </IconButton>
    </div>
  );
}
