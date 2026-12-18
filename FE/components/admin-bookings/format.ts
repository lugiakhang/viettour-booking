const VN_TIME_ZONE = 'Asia/Ho_Chi_Minh';

const dayFormatter = new Intl.DateTimeFormat('vi-VN', {
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
  timeZone: VN_TIME_ZONE,
});
const timeFormatter = new Intl.DateTimeFormat('vi-VN', {
  hour: '2-digit',
  minute: '2-digit',
  hour12: false,
  timeZone: VN_TIME_ZONE,
});

/**
 * Định dạng ngày `dd/MM/yyyy` (đủ số 0) theo giờ Việt Nam.
 * Chuỗi ngày thuần `YYYY-MM-DD` (cột date của lịch khởi hành) được đảo trực tiếp,
 * không đi qua `Date` để khỏi lệch ngày do múi giờ trình duyệt.
 */
export function formatDateVN(value: string | Date | null | undefined): string {
  if (!value) return '—';
  if (typeof value === 'string') {
    const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
    if (match) return `${match[3]}/${match[2]}/${match[1]}`;
  }
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  return dayFormatter.format(date);
}

/** `dd/MM/yyyy HH:mm` theo giờ Việt Nam, dùng cho thời điểm đặt đơn. */
export function formatDateTimeVN(value: string | Date | null | undefined): string {
  if (!value) return '—';
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  return `${dayFormatter.format(date)} ${timeFormatter.format(date)}`;
}
