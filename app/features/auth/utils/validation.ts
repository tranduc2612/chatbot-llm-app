import { PASSWORD_MIN_LENGTH } from "../constants";
import type { FieldErrors, LoginValues, RegisterValues } from "../types";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validateEmail(email: string) {
  if (!email) return "Vui lòng nhập email.";
  if (!EMAIL_PATTERN.test(email)) return "Email không hợp lệ.";
}

function hasErrors<T>(errors: FieldErrors<T>) {
  return Object.values(errors).some(Boolean);
}

/** Trả về lỗi theo field, hoặc `null` nếu hợp lệ. */
export function validateLogin(values: LoginValues): FieldErrors<LoginValues> | null {
  const errors: FieldErrors<LoginValues> = {
    email: validateEmail(values.email),
    password: values.password ? undefined : "Vui lòng nhập mật khẩu.",
  };
  return hasErrors(errors) ? errors : null;
}

export function validateRegister(values: RegisterValues): FieldErrors<RegisterValues> | null {
  const errors: FieldErrors<RegisterValues> = {
    name: values.name.trim().length >= 2 ? undefined : "Tên cần ít nhất 2 ký tự.",
    email: validateEmail(values.email),
    password:
      values.password.length >= PASSWORD_MIN_LENGTH
        ? undefined
        : `Mật khẩu cần ít nhất ${PASSWORD_MIN_LENGTH} ký tự.`,
    confirmPassword:
      values.confirmPassword === values.password ? undefined : "Mật khẩu nhập lại không khớp.",
  };
  return hasErrors(errors) ? errors : null;
}
