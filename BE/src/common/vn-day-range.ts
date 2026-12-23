import { BadRequestException } from '@nestjs/common';

// Việt Nam là UTC+7 quanh năm, không có giờ mùa hè.
const VN_OFFSET_MS = 7 * 60 * 60 * 1000;
const DAY_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/;
const INVALID_DAY_MESSAGE = 'Ngày không hợp lệ, định dạng YYYY-MM-DD';

/** Ngày `YYYY-MM-DD` của một thời điểm, tính theo giờ Việt Nam (không phụ thuộc múi giờ máy chạy). */
export function vnDayKey(date: Date): string {
  return new Date(date.getTime() + VN_OFFSET_MS).toISOString().slice(0, 10);
}

/** Hôm nay theo giờ Việt Nam, dạng `YYYY-MM-DD`. */
export function vnToday(): string {
  return vnDayKey(new Date());
}

function parseDay(value: string): { year: number; month: number; day: number } {
  const match = DAY_PATTERN.exec(value);
  if (!match) throw new BadRequestException(INVALID_DAY_MESSAGE);
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  // Từ chối ngày không có thật (ví dụ 2026-02-31) thay vì để Date tự cuộn sang tháng sau.
  const check = new Date(Date.UTC(year, month - 1, day));
  if (
    check.getUTCFullYear() !== year ||
    check.getUTCMonth() !== month - 1 ||
    check.getUTCDate() !== day
  ) {
    throw new BadRequestException(INVALID_DAY_MESSAGE);
  }
  return { year, month, day };
}

/**
 * Đổi khoảng ngày `YYYY-MM-DD` người dùng chọn thành khoảng thời điểm tuyệt đối:
 * `from` = 00:00:00.000 giờ VN của ngày đó, `to` = 23:59:59.999 giờ VN của ngày đó.
 * Tham số rỗng/undefined thì bỏ khóa tương ứng.
 */
export function vnDayRange(from?: string, to?: string): { from?: Date; to?: Date } {
  const range: { from?: Date; to?: Date } = {};
  if (from) {
    const { year, month, day } = parseDay(from);
    range.from = new Date(Date.UTC(year, month - 1, day) - VN_OFFSET_MS);
  }
  if (to) {
    const { year, month, day } = parseDay(to);
    range.to = new Date(Date.UTC(year, month - 1, day + 1) - VN_OFFSET_MS - 1);
  }
  return range;
}
