/** Public API của feature documents (trang quản trị tài liệu RAG, chỉ admin). */
export { DocumentsPage } from "./components/documents-page";
export { documentsKeys, documentsQueryOptions, getDocuments } from "./services/documents-api";
export { DOCUMENTS_ENDPOINTS } from "./constants";
export type { DocumentInfo, DocumentListParams, DocumentListResponse } from "./types";
