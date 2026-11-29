import { cn } from "~/lib/cn";

interface AmbientBackdropProps {
  /**
   * vivid: màu đậm hơn, cho trang ít chữ (đăng nhập).
   * subtle: dịu hơn, cho trang đọc nhiều (chat).
   */
  intensity?: "vivid" | "subtle";
  className?: string;
}

/**
 * Nền gradient dùng chung toàn app: các quả cầu màu nhấn trôi chậm, nhòe mạnh, kèm lớp hạt nhiễu.
 * Chỉ dùng transform để chuyển động mượt; đứng yên khi bật giảm chuyển động.
 */
export function AmbientBackdrop({ intensity = "vivid", className }: AmbientBackdropProps) {
  const subtle = intensity === "subtle";
  return (
    <div
      aria-hidden
      className={cn("grain pointer-events-none absolute inset-0 -z-10 overflow-hidden", className)}
    >
      <div className="absolute inset-0 bg-[radial-gradient(120%_80%_at_100%_0%,var(--color-accent-50),transparent_60%)] dark:bg-[radial-gradient(120%_80%_at_100%_0%,color-mix(in_oklch,var(--color-accent-700)_35%,transparent),transparent_60%)]" />
      <div
        className={cn(
          "ambient-orb -top-32 -left-24 size-[520px]",
          subtle ? "bg-accent-400/20 dark:bg-accent-600/15" : "bg-accent-400/35 dark:bg-accent-600/25",
        )}
      />
      <div
        className={cn(
          "ambient-orb top-1/3 -right-40 size-[600px]",
          subtle ? "bg-sky-300/20 dark:bg-accent-700/20" : "bg-sky-300/30 dark:bg-accent-700/30",
        )}
        style={{ animationDelay: "-6s", animationDuration: "22s" }}
      />
      <div
        className={cn(
          "ambient-orb -bottom-48 left-1/4 size-[480px]",
          subtle ? "bg-accent-200/35 dark:bg-zinc-700/30" : "bg-accent-200/50 dark:bg-zinc-700/40",
        )}
        style={{ animationDelay: "-12s", animationDuration: "26s" }}
      />
    </div>
  );
}
