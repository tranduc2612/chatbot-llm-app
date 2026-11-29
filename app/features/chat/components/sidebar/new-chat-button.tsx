import { NotePencil } from "@phosphor-icons/react";
import { Button, Kbd } from "~/components/ui";

export function NewChatButton({ onClick }: { onClick: () => void }) {
  return (
    <Button variant="glass" onClick={onClick} className="h-10 w-full justify-start">
      <NotePencil size={16} className="text-accent-600 dark:text-accent-400" />
      Hội thoại mới
      <Kbd className="ml-auto text-zinc-500 touch:hidden">Ctrl K</Kbd>
    </Button>
  );
}
