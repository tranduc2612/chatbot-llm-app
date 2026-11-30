export type UserRole = "admin" | "user" | (string & {});

/** Người dùng đã đăng nhập (đã chuyển từ `UserResponse` của backend sang dạng UI dùng). */
export interface User {
  id: string;
  /** Tên hiển thị: `full_name`, thiếu thì dùng `username`. */
  name: string;
  email: string;
  username: string;
  role: UserRole;
}

export interface LoginValues {
  /** Email hoặc tên đăng nhập (backend nhận cả hai ở trường `username`). */
  identifier: string;
  password: string;
}

export interface RegisterValues {
  name: string;
  username: string;
  email: string;
  password: string;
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
