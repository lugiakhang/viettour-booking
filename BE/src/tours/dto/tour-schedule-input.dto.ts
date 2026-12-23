import { Type } from 'class-transformer';
import {
  IsDateString,
  IsInt,
  IsNumber,
  IsOptional,
  IsUUID,
  Max,
  Min,
} from 'class-validator';

export const MAX_SCHEDULE_SEATS = 10000;
export const MAX_PRICE = 1_000_000_000;

/**
 * Một dòng lịch khởi hành nằm trong body lưu tour (POST/PATCH /tours). Có `id` = sửa lịch đã
 * có, không có `id` = thêm lịch mới. `priceOverride` bỏ trống/null = lịch theo giá tour.
 */
export class TourScheduleInputDto {
  @IsOptional()
  @IsUUID('all', { message: 'Mã lịch khởi hành không hợp lệ' })
  id?: string;

  @IsDateString({}, { message: 'Ngày khởi hành không hợp lệ, định dạng YYYY-MM-DD' })
  departureDate: string;

  @Type(() => Number)
  @IsInt({ message: 'Số chỗ tối đa phải là số nguyên' })
  @Min(1, { message: 'Số chỗ tối đa phải từ 1 trở lên' })
  @Max(MAX_SCHEDULE_SEATS, { message: 'Số chỗ tối đa không quá 10.000' })
  maxSeats: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber({}, { message: 'Giá riêng của lịch phải là số' })
  @Min(0, { message: 'Giá riêng của lịch không được âm' })
  @Max(MAX_PRICE, { message: 'Giá riêng của lịch không quá 1.000.000.000đ' })
  priceOverride?: number | null;
}
