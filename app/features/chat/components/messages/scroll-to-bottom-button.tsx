import { ArrowDown } from "@phosphor-icons/react";

export function ScrollToBottomButton({ onClick }: { onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label="Cuộn xuống cuối"
      className="glass absolute bottom-3 left-1/2 grid size-10 -translate-x-1/2 place-items-center rounded-full text-zinc-700 transition hover:text-zinc-950 active:scale-95 dark:text-zinc-200 dark:hover:text-white"
    >
      <ArrowDown size={16} weight="bold" />
    </button>
  );
}
