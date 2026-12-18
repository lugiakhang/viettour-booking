import { IsEnum, IsOptional, IsUUID, Matches } from 'class-validator';
import { BookingStatus } from '../../entities/booking.entity.js';

const DAY_MESSAGE = 'Ngày không hợp lệ, định dạng YYYY-MM-DD';

export class QueryBookingDto {
  @IsOptional()
  @IsEnum(BookingStatus, { message: 'Trạng thái đơn không hợp lệ' })
  status?: BookingStatus;

  @IsOptional()
  @IsUUID('all', { message: 'Mã tour không hợp lệ' })
  tourId?: string;

  /** Ngày `YYYY-MM-DD` tính theo giờ Việt Nam (xem `vnDayRange`). */
  @IsOptional()
  @Matches(/^\d{4}-\d{2}-\d{2}$/, { message: DAY_MESSAGE })
  from?: string;

  @IsOptional()
  @Matches(/^\d{4}-\d{2}-\d{2}$/, { message: DAY_MESSAGE })
  to?: string;
}
