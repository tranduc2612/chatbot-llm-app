export interface User {
  id: string;
  name: string;
  email: string;
}

export interface LoginValues {
  email: string;
  password: string;
}

export interface RegisterValues extends LoginValues {
  name: string;
  confirmPassword: string;
}

/** Lỗi theo từng ô, key là tên field. */
export type FieldErrors<T> = Partial<Record<keyof T, string>>;

/**
 * Dữ liệu clientAction trả về cho form khi thất bại.
 * Không bao giờ trả lại mật khẩu, chỉ các giá trị an toàn để điền lại.
 */
export interface AuthActionData<T> {
  fieldErrors?: FieldErrors<T>;
  formError?: string;
  values?: Partial<Omit<T, "password" | "confirmPassword">>;
}
