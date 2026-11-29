import { List, NotePencil } from "@phosphor-icons/react";
import { IconButton } from "~/components/ui";
import { ModelPicker } from "./model-picker";

interface ChatHeaderProps {
  model: string;
  onModelChange: (id: string) => void;
  onOpenSidebar: () => void;
  onNewChat: () => void;
}

export function ChatHeader({ model, onModelChange, onOpenSidebar, onNewChat }: ChatHeaderProps) {
  return (
    <header className="relative z-10 flex h-16 shrink-0 items-center gap-2 px-3 sm:px-4 lg:px-5 short:h-14">
      <IconButton label="Mở sidebar" variant="glass" onClick={onOpenSidebar} className="lg:hidden">
        <List size={18} />
      </IconButton>
      <ModelPicker value={model} onChange={onModelChange} />
      <IconButton label="Hội thoại mới" variant="glass" onClick={onNewChat} className="ml-auto lg:hidden">
        <NotePencil size={18} />
      </IconButton>
    </header>
  );
}
