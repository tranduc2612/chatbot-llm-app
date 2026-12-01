// Resource route (không có component): Chrome DevTools gọi
// /.well-known/appspecific/com.chrome.devtools.json để dò cấu hình workspace.
// App không dùng tính năng này nên trả 404 rỗng, tránh stack trace "No route matches" trên terminal.
export function loader() {
  return new Response(null, { status: 404 });
}
