// Tiện ích ngày/tiền cho Dashboard và Báo cáo. Mọi "ngày" ở đây là chuỗi `YYYY-MM-DD` theo giờ Việt Nam,
// không phụ thuộc múi giờ của trình duyệt (khớp quy ước của BE: `vnDayRange`/`vnDayKey`).

const VN_TIME_ZONE = 'Asia/Ho_Chi_Minh';
const DAY_MS = 24 * 60 * 60 * 1000;

const vnDayFormatter = new Intl.DateTimeFormat('en-CA', {
  timeZone: VN_TIME_ZONE,
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
});

/** `YYYY-MM-DD` của một thời điểm theo giờ VN. */
export function vnDayKeyOf(date: Date): string {
  return vnDayFormatter.format(date);
}

/** Hôm nay (giờ VN) dạng `YYYY-MM-DD`. */
export function vnTodayKey(): string {
  return vnDayKeyOf(new Date());
}

function toUtcMs(key: string): number {
  const [y, m, d] = key.split('-').map(Number);
  return Date.UTC(y, m - 1, d);
}

/** Cộng/trừ số ngày vào một `YYYY-MM-DD`. */
export function addDays(key: string, days: number): string {
  return new Date(toUtcMs(key) + days * DAY_MS).toISOString().slice(0, 10);
}

/** Danh sách các ngày liên tiếp từ `from` đến `to` (gồm cả hai đầu). */
export function eachDay(from: string, to: string): string[] {
  const days: string[] = [];
  for (let ms = toUtcMs(from); ms <= toUtcMs(to); ms += DAY_MS) {
    days.push(new Date(ms).toISOString().slice(0, 10));
    if (days.length > 3660) break;
  }
  return days;
}

/** `YYYY-MM-DD` → `dd/MM/yyyy` (đủ số 0). */
export function formatDay(key: string): string {
  const [y, m, d] = key.split('-');
  return `${d}/${m}/${y}`;
}

/** `YYYY-MM-DD` → `dd/MM`. */
export function formatShortDay(key: string): string {
  const [, m, d] = key.split('-');
  return `${d}/${m}`;
}

/** Thời điểm ISO (ví dụ `createdAt`) → `dd/MM/yyyy` theo giờ VN. */
export function formatIsoDay(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '—';
  return formatDay(vnDayKeyOf(date));
}

/** Ngày khởi hành của lịch (`YYYY-MM-DD` hoặc ISO) → `dd/MM/yyyy`. */
export function formatDepartureDate(value: string | null | undefined): string {
  if (!value) return '—';
  return /^\d{4}-\d{2}-\d{2}$/.test(value.slice(0, 10)) ? formatDay(value.slice(0, 10)) : '—';
}

export const formatVnd = (value: number) => `${value.toLocaleString('vi-VN')}đ`;

/** Rút gọn tiền cho nhãn trục: 0, 500k, 1 tr, 1,5 tr, 12 tr, 1,2 tỷ. */
export function formatVndShort(value: number): string {
  if (value === 0) return '0';
  const trim = (n: number) => String(Math.round(n * 10) / 10).replace('.', ',');
  if (value >= 1_000_000_000) return `${trim(value / 1_000_000_000)} tỷ`;
  if (value >= 1_000_000) return `${trim(value / 1_000_000)} tr`;
  if (value >= 1_000) return `${trim(value / 1_000)}k`;
  return String(value);
}

/** Mốc "đẹp" (1, 2, 2.5, 5, 10 × 10^k) cho trục tung, chia thành `steps` khoảng đều. */
export function niceScale(maxValue: number, steps = 4): { max: number; ticks: number[] } {
  const safe = Math.max(maxValue, 1);
  const rough = safe / steps;
  const pow = Math.pow(10, Math.floor(Math.log10(rough)));
  const norm = rough / pow;
  const stepNorm = norm <= 1 ? 1 : norm <= 2 ? 2 : norm <= 2.5 ? 2.5 : norm <= 5 ? 5 : 10;
  const step = stepNorm * pow;
  return { max: step * steps, ticks: Array.from({ length: steps + 1 }, (_, i) => step * i) };
}
