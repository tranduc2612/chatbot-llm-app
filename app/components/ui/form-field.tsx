import { cloneElement, isValidElement, useId, type ReactElement, type ReactNode } from "react";
import { Label } from "./label";

interface FormFieldProps {
  label: string;
  /** Gợi ý bên dưới ô (bị thay bằng lỗi khi có lỗi). */
  hint?: string;
  error?: string;
  /** Phần tử bên phải nhãn, vd. link "Quên mật khẩu?" */
  labelAside?: ReactNode;
  /** Một ô nhập duy nhất; FormField tự gắn id, aria-describedby và invalid. */
  children: ReactElement<Record<string, unknown>>;
}

/** Nhãn ở trên, ô nhập ở giữa, gợi ý hoặc lỗi ở dưới. */
export function FormField({ label, hint, error, labelAside, children }: FormFieldProps) {
  const id = useId();
  const messageId = `${id}-message`;
  const message = error ?? hint;

  const control = isValidElement(children)
    ? cloneElement(children, {
        id,
        invalid: !!error,
        "aria-describedby": message ? messageId : undefined,
      })
    : children;

  return (
    <div className="grid gap-2">
      <div className="flex items-center justify-between">
        <Label htmlFor={id}>{label}</Label>
        {labelAside}
      </div>
      {control}
      {message && (
        <p
          id={messageId}
          className={error ? "text-sm text-red-700 dark:text-red-400" : "text-sm text-zinc-600 dark:text-zinc-400"}
        >
          {message}
        </p>
      )}
    </div>
  );
}
