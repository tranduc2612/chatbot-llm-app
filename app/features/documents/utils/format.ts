import { UPLOAD_EXTENSIONS, UPLOAD_MAX_MB } from "../constants";

const dateFormatter = new Intl.DateTimeFormat("vi-VN", { dateStyle: "medium", timeStyle: "short" });

/** "30 thg 11, 2026, 14:05"; null/hỏng → "—". */
export function formatUploadedAt(iso: string | null) {
  if (!iso) return "—";
  const date = new Date(iso);
  return Number.isNaN(date.getTime()) ? "—" : dateFormatter.format(date);
}

/** Phần mở rộng của file, viết hoa (vd. "PDF"); không có → "FILE". */
export function fileExtension(filename: string) {
  const dot = filename.lastIndexOf(".");
  return dot > 0 && dot < filename.length - 1 ? filename.slice(dot + 1).toUpperCase() : "FILE";
}

/** Đọc số trang từ query string, sai → 1. */
export function parsePage(value: string | null) {
  const n = Number(value);
  return Number.isInteger(n) && n >= 1 ? n : 1;
}

/** "1,2 MB", "340 KB". */
export function formatFileSize(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / 1024 / 1024).toLocaleString("vi-VN", { maximumFractionDigits: 1 })} MB`;
}

/** Kiểm tra trước khi gửi (cùng ràng buộc với backend). Trả câu lỗi, hợp lệ → null. */
export function validateUploadFile(file: File): string | null {
  const name = file.name.toLowerCase();
  if (!UPLOAD_EXTENSIONS.some((ext) => name.endsWith(ext))) {
    return `Chỉ hỗ trợ ${UPLOAD_EXTENSIONS.join(", ")}.`;
  }
  if (file.size === 0) return "File rỗng.";
  if (file.size > UPLOAD_MAX_MB * 1024 * 1024) return `File vượt quá ${UPLOAD_MAX_MB} MB.`;
  return null;
}
