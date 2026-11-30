import { DocumentsPage } from "~/features/documents";
import type { Route } from "./+types/admin-documents";

export function meta({}: Route.MetaArgs) {
  return [{ title: "Tài liệu · Lumen Chat" }];
}

export default function AdminDocuments() {
  return <DocumentsPage />;
}
