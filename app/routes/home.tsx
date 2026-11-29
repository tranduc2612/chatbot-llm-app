import { ChatPage } from "~/features/chat";
import type { Route } from "./+types/home";

export function meta({}: Route.MetaArgs) {
  return [{ title: "Lumen Chat" }, { name: "description", content: "Giao diện chatbot LLM" }];
}

export default function Home() {
  return <ChatPage />;
}
