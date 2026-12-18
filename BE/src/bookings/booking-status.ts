import { BadRequestException } from '@nestjs/common';
import { BookingStatus } from '../entities/booking.entity.js';

export const BOOKING_STATUS_LABEL: Record<BookingStatus, string> = {
  [BookingStatus.PENDING]: 'Chờ duyệt',
  [BookingStatus.CONFIRMED]: 'Xác nhận',
  [BookingStatus.REJECTED]: 'Từ chối',
  [BookingStatus.CANCELLED]: 'Đã hủy',
  [BookingStatus.COMPLETED]: 'Hoàn thành',
};

/** Bảng chuyển trạng thái hợp lệ; BE là nguồn đúng, FE chỉ hiển thị nút phù hợp. */
export const ALLOWED_TRANSITIONS: Record<BookingStatus, BookingStatus[]> = {
  [BookingStatus.PENDING]: [
    BookingStatus.CONFIRMED,
    BookingStatus.REJECTED,
    BookingStatus.CANCELLED,
  ],
  [BookingStatus.CONFIRMED]: [BookingStatus.COMPLETED, BookingStatus.CANCELLED],
  [BookingStatus.REJECTED]: [],
  [BookingStatus.CANCELLED]: [],
  [BookingStatus.COMPLETED]: [],
};

export function assertTransition(from: BookingStatus, to: BookingStatus): void {
  if (!ALLOWED_TRANSITIONS[from].includes(to)) {
    throw new BadRequestException(
      `Đơn đang ở trạng thái "${BOOKING_STATUS_LABEL[from]}", không thể chuyển sang "${BOOKING_STATUS_LABEL[to]}"`,
    );
  }
}
