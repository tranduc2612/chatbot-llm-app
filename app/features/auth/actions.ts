import { redirect } from "react-router";
import { redirectTarget } from "./guards";
import { AuthFieldError, authService } from "./services/auth-service";
import { useSessionStore } from "./stores/session-store";
import type { AuthActionData, LoginValues, RegisterValues } from "./types";
import { readFields } from "./utils/form-data";
import { validateLogin, validateRegister } from "./utils/validation";

/*
  Xử lý submit form, gọi từ `clientAction` của route.
  Thành công: redirect. Thất bại: trả dữ liệu để form hiện lỗi (route nhận qua `actionData`).
*/

const errorMessage = (err: unknown) => (err instanceof Error ? err.message : "Đã có lỗi xảy ra. Vui lòng thử lại.");

/** Lỗi gắn với một ô → fieldErrors, còn lại → formError. */
function toActionError<T>(err: unknown, fields: readonly (keyof T & string)[]): Pick<AuthActionData<T>, "fieldErrors" | "formError"> {
  if (err instanceof AuthFieldError && (fields as readonly string[]).includes(err.field)) {
    return { fieldErrors: { [err.field]: err.message } as AuthActionData<T>["fieldErrors"] };
  }
  return { formError: errorMessage(err) };
}

const LOGIN_FIELDS = ["identifier", "password"] as const;
const REGISTER_FIELDS = ["name", "username", "email", "password", "confirmPassword"] as const;

export async function handleLogin(request: Request) {
  const values: LoginValues = readFields(await request.formData(), LOGIN_FIELDS);
  const safeValues = { identifier: values.identifier };

  const fieldErrors = validateLogin(values);
  if (fieldErrors) return { fieldErrors, values: safeValues } satisfies AuthActionData<LoginValues>;

  try {
    useSessionStore.getState().setUser(await authService.login(values));
  } catch (err) {
    return { ...toActionError<LoginValues>(err, LOGIN_FIELDS), values: safeValues } satisfies AuthActionData<LoginValues>;
  }
  return redirect(redirectTarget(request));
}

export async function handleRegister(request: Request) {
  const values: RegisterValues = readFields(await request.formData(), REGISTER_FIELDS);
  const safeValues = { name: values.name, username: values.username, email: values.email };

  const fieldErrors = validateRegister(values);
  if (fieldErrors) return { fieldErrors, values: safeValues } satisfies AuthActionData<RegisterValues>;

  try {
    useSessionStore.getState().setUser(await authService.register(values));
  } catch (err) {
    return {
      ...toActionError<RegisterValues>(err, REGISTER_FIELDS),
      values: safeValues,
    } satisfies AuthActionData<RegisterValues>;
  }
  return redirect(redirectTarget(request));
}
