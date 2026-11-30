/**
 * Danh sách model lấy từ backend (`GET /rag/models`), không khai báo cứng ở frontend.
 * Chuỗi rỗng = "dùng model mặc định của backend" (không gửi trường `model`).
 * Hội thoại cũ lưu id không còn trong danh sách cũng được coi như model mặc định.
 */
export const DEFAULT_MODEL_ID = "";
