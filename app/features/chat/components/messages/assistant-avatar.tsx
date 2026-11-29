import { Sparkle } from "@phosphor-icons/react";

export function AssistantAvatar() {
  return (
    <span className="mt-0.5 grid size-8 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-accent-500 to-accent-700 text-white shadow-[inset_0_1px_0_rgb(255_255_255/0.3),0_6px_16px_-8px_var(--color-accent-600)]">
      <Sparkle size={15} weight="fill" />
    </span>
  );
}
