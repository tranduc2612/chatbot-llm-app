import { handleRegister, RegisterForm } from "~/features/auth";
import type { Route } from "./+types/register";

export const meta: Route.MetaFunction = () => [{ title: "Đăng ký | Lumen Chat" }];

export async function clientAction({ request }: Route.ClientActionArgs) {
  return handleRegister(request);
}

export default function Register({ actionData }: Route.ComponentProps) {
  return <RegisterForm actionData={actionData} />;
}
