import { Form } from "react-router";
import { FormField, Input, PasswordInput } from "~/components/ui";
import { useResetKey } from "../hooks/use-reset-key";
import type { AuthActionData, LoginValues } from "../types";
import { AuthHeading } from "./auth-heading";
import { FormAlert } from "./form-alert";
import { SubmitButton } from "./submit-button";

export function LoginForm({ actionData }: { actionData?: AuthActionData<LoginValues> }) {
  const errors = actionData?.fieldErrors;
  // Mỗi lần action trả kết quả (lỗi) → mount lại ô mật khẩu để xóa giá trị đã nhập.
  const passwordKey = useResetKey(actionData);

  return (
    <>
      <AuthHeading title="Chào mừng trở lại" description="Đăng nhập để tiếp tục các cuộc hội thoại của bạn." />

      {/* noValidate: dùng validation của mình để thông báo lỗi nhất quán */}
      <Form method="post" noValidate className="grid gap-4 sm:gap-5">
        <FormAlert message={actionData?.formError} />

        <FormField label="Email hoặc tên đăng nhập" error={errors?.identifier}>
          <Input
            appearance="glass"
            name="identifier"
            autoComplete="username"
            autoCapitalize="none"
            spellCheck={false}
            placeholder="ban@vidu.com"
            defaultValue={actionData?.values?.identifier}
          />
        </FormField>

        <FormField
          label="Mật khẩu"
          error={errors?.password}
          labelAside={
            // Nút (không phải span) để Tab tới được và trình đọc màn hình đọc "không khả dụng";
            // aria-disabled thay vì disabled để vẫn nhận focus và hiện tooltip.
            <button
              type="button"
              aria-disabled="true"
              title="Tính năng đang được phát triển"
              onClick={(e) => e.preventDefault()}
              className="cursor-not-allowed rounded-md text-sm text-zinc-500 outline-none focus-visible:ring-4 focus-visible:ring-accent-500/25"
            >
              Quên mật khẩu?
            </button>
          }
        >
          <PasswordInput key={passwordKey} appearance="glass" name="password" autoComplete="current-password" />
        </FormField>

        <SubmitButton pendingLabel="Đang đăng nhập...">Đăng nhập</SubmitButton>
      </Form>
    </>
  );
}
