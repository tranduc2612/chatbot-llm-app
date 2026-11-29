import { redirect } from "react-router";
import { AUTH_ROUTES } from "./constants";
import { authService } from "./services/auth-service";
import { useSessionStore } from "./stores/session-store";
import type { AuthActionData, LoginValues, RegisterValues } from "./types";
import { readFields } from "./utils/form-data";
import { validateLogin, validateRegister } from "./utils/validation";

/*
  Xử lý submit form, gọi từ `clientAction` của route.
  Thành công: redirect. Thất bại: trả dữ liệu để form hiện lỗi (route nhận qua `actionData`).
*/

const errorMessage = (err: unknown) => (err instanceof Error ? err.message : "Đã có lỗi xảy ra. Vui lòng thử lại.");

export async function handleLogin(request: Request) {
  const values: LoginValues = readFields(await request.formData(), ["email", "password"] as const);
  const safeValues = { email: values.email };

  const fieldErrors = validateLogin(values);
  if (fieldErrors) return { fieldErrors, values: safeValues } satisfies AuthActionData<LoginValues>;

  try {
    useSessionStore.getState().setUser(await authService.login(values));
  } catch (err) {
    return { formError: errorMessage(err), values: safeValues } satisfies AuthActionData<LoginValues>;
  }
  return redirect(AUTH_ROUTES.afterAuth);
}

export async function handleRegister(request: Request) {
  const values: RegisterValues = readFields(await request.formData(), [
    "name",
    "email",
    "password",
    "confirmPassword",
  ] as const);
  const safeValues = { name: values.name, email: values.email };

  const fieldErrors = validateRegister(values);
  if (fieldErrors) return { fieldErrors, values: safeValues } satisfies AuthActionData<RegisterValues>;

  try {
    useSessionStore.getState().setUser(await authService.register(values));
  } catch (err) {
    return { formError: errorMessage(err), values: safeValues } satisfies AuthActionData<RegisterValues>;
  }
  return redirect(AUTH_ROUTES.afterAuth);
}
