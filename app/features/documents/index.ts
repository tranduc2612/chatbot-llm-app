/** Public API của feature documents (trang quản trị tài liệu RAG, chỉ admin). */
export { DocumentsPage } from "./components/documents-page";
export {
  deleteDocument,
  deleteDocumentMutationOptions,
  documentsKeys,
  documentsMutationKeys,
  documentsQueryOptions,
  getDocuments,
  uploadDocument,
  uploadDocumentMutationOptions,
} from "./services/documents-api";
export { DOCUMENTS_ENDPOINTS, UPLOAD_EXTENSIONS, UPLOAD_MAX_MB } from "./constants";
export type {
  DocumentInfo,
  DocumentIngestResponse,
  DocumentListParams,
  DocumentListResponse,
  UploadItem,
  UploadStatus,
} from "./types";
