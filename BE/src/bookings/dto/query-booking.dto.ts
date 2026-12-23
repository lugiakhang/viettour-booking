import { Type } from 'class-transformer';
import { IsEnum, IsInt, IsOptional, IsString, IsUUID, Matches, Max, MaxLength, Min } from 'class-validator';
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

  /** Tìm theo mã đơn, tên người đặt hoặc tên tour (không phân biệt hoa thường). */
  @IsOptional()
  @IsString()
  @MaxLength(100, { message: 'Từ khoá tìm kiếm không quá 100 ký tự' })
  search?: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: 'Số trang phải là số nguyên' })
  @Min(1, { message: 'Số trang phải từ 1 trở lên' })
  page?: number = 1;

  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: 'Số đơn mỗi trang phải là số nguyên' })
  @Min(1, { message: 'Số đơn mỗi trang phải từ 1 trở lên' })
  @Max(100, { message: 'Số đơn mỗi trang tối đa 100' })
  limit?: number = 10;
}
