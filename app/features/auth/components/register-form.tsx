import { Form } from "react-router";
import { FormField, Input, PasswordInput } from "~/components/ui";
import { PASSWORD_MIN_LENGTH } from "../constants";
import type { AuthActionData, RegisterValues } from "../types";
import { AuthHeading } from "./auth-heading";
import { FormAlert } from "./form-alert";
import { SubmitButton } from "./submit-button";

export function RegisterForm({ actionData }: { actionData?: AuthActionData<RegisterValues> }) {
  const errors = actionData?.fieldErrors;

  return (
    <>
      <AuthHeading title="Bắt đầu với Lumen" description="Lưu lịch sử hội thoại và dùng trên mọi thiết bị." />

      <Form method="post" noValidate className="grid gap-4 sm:gap-5">
        <FormAlert message={actionData?.formError} />

        <FormField label="Tên hiển thị" error={errors?.name}>
          <Input appearance="glass" name="name" autoComplete="name" placeholder="Minh Anh" defaultValue={actionData?.values?.name} />
        </FormField>

        <FormField label="Tên đăng nhập" hint="Chữ không dấu, số và _ . -" error={errors?.username}>
          <Input
            appearance="glass"
            name="username"
            autoComplete="username"
            autoCapitalize="none"
            spellCheck={false}
            placeholder="minhanh"
            defaultValue={actionData?.values?.username}
          />
        </FormField>

        <FormField label="Email" error={errors?.email}>
          <Input
            appearance="glass"
            name="email"
            type="email"
            autoComplete="email"
            placeholder="ban@vidu.com"
            defaultValue={actionData?.values?.email}
          />
        </FormField>

        <FormField
          label="Mật khẩu"
          hint={`Ít nhất ${PASSWORD_MIN_LENGTH} ký tự.`}
          error={errors?.password}
        >
          <PasswordInput appearance="glass" name="password" autoComplete="new-password" />
        </FormField>

        <FormField label="Nhập lại mật khẩu" error={errors?.confirmPassword}>
          <PasswordInput appearance="glass" name="confirmPassword" autoComplete="new-password" />
        </FormField>

        <SubmitButton pendingLabel="Đang tạo tài khoản...">Tạo tài khoản</SubmitButton>
      </Form>
    </>
  );
}
