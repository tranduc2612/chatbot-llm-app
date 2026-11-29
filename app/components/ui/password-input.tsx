import { useState } from "react";
import { Eye, EyeSlash } from "@phosphor-icons/react";
import { cn } from "~/lib/cn";
import { Input, type InputProps } from "./input";

/** Ô mật khẩu có nút hiện/ẩn. */
export function PasswordInput({ className, ...props }: Omit<InputProps, "type">) {
  const [visible, setVisible] = useState(false);
  return (
    <div className="relative">
      <Input type={visible ? "text" : "password"} className={cn("pr-11", className)} {...props} />
      <button
        type="button"
        onClick={() => setVisible((v) => !v)}
        aria-label={visible ? "Ẩn mật khẩu" : "Hiện mật khẩu"}
        className="absolute inset-y-0 right-0 grid w-11 place-items-center text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200"
      >
        {visible ? <EyeSlash size={18} /> : <Eye size={18} />}
      </button>
    </div>
  );
}
