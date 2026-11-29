import { handleLogin, LoginForm } from "~/features/auth";
import type { Route } from "./+types/login";

export const meta: Route.MetaFunction = () => [{ title: "Đăng nhập | Lumen Chat" }];

// Chạy trên trình duyệt khi <Form method="post"> được submit
export async function clientAction({ request }: Route.ClientActionArgs) {
  return handleLogin(request);
}

export default function Login({ actionData }: Route.ComponentProps) {
  return <LoginForm actionData={actionData} />;
}
