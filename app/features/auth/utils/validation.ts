import {
  PASSWORD_MAX_LENGTH,
  PASSWORD_MIN_LENGTH,
  USERNAME_MAX_LENGTH,
  USERNAME_MIN_LENGTH,
  USERNAME_PATTERN,
} from "../constants";
import type { FieldErrors, LoginValues, RegisterValues } from "../types";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validateEmail(email: string) {
  if (!email) return "Vui lòng nhập email.";
  if (!EMAIL_PATTERN.test(email)) return "Email không hợp lệ.";
}

function validateUsername(username: string) {
  const value = username.trim();
  if (!value) return "Vui lòng nhập tên đăng nhập.";
  if (value.length < USERNAME_MIN_LENGTH || value.length > USERNAME_MAX_LENGTH) {
    return `Tên đăng nhập từ ${USERNAME_MIN_LENGTH} đến ${USERNAME_MAX_LENGTH} ký tự.`;
  }
  if (!USERNAME_PATTERN.test(value)) return "Chỉ dùng chữ không dấu, số và các ký tự _ . -";
}

function validatePassword(password: string) {
  if (password.length < PASSWORD_MIN_LENGTH) return `Mật khẩu cần ít nhất ${PASSWORD_MIN_LENGTH} ký tự.`;
  if (password.length > PASSWORD_MAX_LENGTH) return `Mật khẩu tối đa ${PASSWORD_MAX_LENGTH} ký tự.`;
}

function hasErrors<T>(errors: FieldErrors<T>) {
  return Object.values(errors).some(Boolean);
}

/** Trả về lỗi theo field, hoặc `null` nếu hợp lệ. */
export function validateLogin(values: LoginValues): FieldErrors<LoginValues> | null {
  const errors: FieldErrors<LoginValues> = {
    identifier: values.identifier.trim() ? undefined : "Vui lòng nhập email hoặc tên đăng nhập.",
    password: values.password ? undefined : "Vui lòng nhập mật khẩu.",
  };
  return hasErrors(errors) ? errors : null;
}

export function validateRegister(values: RegisterValues): FieldErrors<RegisterValues> | null {
  const errors: FieldErrors<RegisterValues> = {
    name: values.name.trim().length >= 2 ? undefined : "Tên cần ít nhất 2 ký tự.",
    username: validateUsername(values.username),
    email: validateEmail(values.email.trim()),
    password: validatePassword(values.password),
    confirmPassword:
      values.confirmPassword === values.password ? undefined : "Mật khẩu nhập lại không khớp.",
  };
  return hasErrors(errors) ? errors : null;
}
