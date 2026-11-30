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
