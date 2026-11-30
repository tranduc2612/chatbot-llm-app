import { useState } from "react";

/**
 * Trả về một `key` tăng mỗi khi `dep` đổi (so sánh theo tham chiếu).
 * Gắn vào ô mật khẩu để React mount lại ô đó sau mỗi lần submit: xóa giá trị đã nhập
 * và đưa nút hiện/ẩn về trạng thái ẩn.
 */
export function useResetKey(dep: unknown): number {
  const [state, setState] = useState({ dep, key: 0 });
  if (state.dep !== dep) {
    // Cập nhật state ngay trong lúc render (mẫu "adjust state on prop change" của React).
    const next = { dep, key: state.key + 1 };
    setState(next);
    return next.key;
  }
  return state.key;
}
