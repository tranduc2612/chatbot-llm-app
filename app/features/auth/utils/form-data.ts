/** Đọc các field dạng chuỗi từ FormData, field thiếu thành chuỗi rỗng. */
export function readFields<K extends string>(form: FormData, keys: readonly K[]): Record<K, string> {
  return Object.fromEntries(keys.map((k) => [k, String(form.get(k) ?? "")])) as Record<K, string>;
}
