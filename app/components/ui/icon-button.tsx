import { cn } from "~/lib/cn";
import { Button, type ButtonProps } from "./button";

export interface IconButtonProps extends Omit<ButtonProps, "size" | "aria-label"> {
  /** Bắt buộc vì nút chỉ có icon, cần nhãn cho trình đọc màn hình. */
  label: string;
  size?: "sm" | "md";
}

/** Nút vuông chỉ chứa icon. */
export function IconButton({ label, size = "md", className, title, ...props }: IconButtonProps) {
  return (
    <Button
      aria-label={label}
      title={title ?? label}
      className={cn("p-0", size === "sm" ? "size-7 pointer-coarse:size-9" : "size-9 pointer-coarse:size-10", className)}
      {...props}
    />
  );
}
