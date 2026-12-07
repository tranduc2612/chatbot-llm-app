/** Một sự kiện Server-Sent Events. `event` mặc định là "message" theo chuẩn SSE. */
export interface SseEvent {
  event: string;
  data: string;
}

/**
 * Đọc body `text/event-stream` thành từng sự kiện (theo chuẩn HTML: dòng `event:`, `data:`,
 * sự kiện kết thúc bằng dòng trống; bỏ qua comment `:` và trường không dùng).
 * Lỗi đọc (mất mạng, AbortSignal của fetch bị hủy) được ném ra nguyên vẹn.
 */
export async function* readSse(body: ReadableStream<Uint8Array>): AsyncGenerator<SseEvent> {
  const reader = body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  let event = "";
  let data: string[] = [];

  const dispatch = (): SseEvent | null => {
    const result = data.length ? { event: event || "message", data: data.join("\n") } : null;
    event = "";
    data = [];
    return result;
  };

  try {
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });

      // Tách theo dòng; dòng cuối có thể chưa trọn nên giữ lại trong buffer.
      // `\r` ở cuối buffer chưa tách: có thể là nửa đầu của `\r\n` bị cắt giữa hai mảnh.
      const lines = buffer.split(/\r\n|\r(?!$)|\n/);
      buffer = lines.pop() ?? "";
      for (const line of lines) {
        if (line === "") {
          const ev = dispatch();
          if (ev) yield ev;
          continue;
        }
        if (line.startsWith(":")) continue;
        const colon = line.indexOf(":");
        const field = colon < 0 ? line : line.slice(0, colon);
        let val = colon < 0 ? "" : line.slice(colon + 1);
        if (val.startsWith(" ")) val = val.slice(1);
        if (field === "event") event = val;
        else if (field === "data") data.push(val);
      }
    }
    buffer = (buffer + decoder.decode()).replace(/\r$/, "");
    // Server đóng stream mà thiếu dòng trống cuối: vẫn phát sự kiện còn dở
    if (buffer) {
      if (buffer.startsWith("data:")) data.push(buffer.slice(5).replace(/^ /, ""));
      else if (buffer.startsWith("event:")) event = buffer.slice(6).trim();
    }
    const last = dispatch();
    if (last) yield last;
  } finally {
    // Caller thoát sớm (break / return) → hủy đọc tiếp
    reader.cancel().catch(() => {});
  }
}
