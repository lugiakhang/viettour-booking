/** Chỉ nhận đường dẫn nội bộ cho `?redirect=`, còn lại về trang chủ (chặn chuyển hướng sang web khác). */
export function safeRedirect(value: string | null): string {
  if (!value || !value.startsWith('/')) return '/';
  // "//host", "/\host" và ký tự điều khiển (trình duyệt tự bỏ) đều có thể thành địa chỉ web khác.
  if (value.startsWith('//') || value.startsWith('/\\') || /[\u0000-\u001f]/.test(value)) return '/';
  return value;
}
