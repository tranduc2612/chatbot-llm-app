/** Tạo id ngắn, đủ duy nhất cho dữ liệu phía client. */
export function createId() {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) return crypto.randomUUID();
  return Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
}
