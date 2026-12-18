import { Type } from 'class-transformer';
import { IsDateString, IsInt, IsNumber, IsOptional, Max, Min } from 'class-validator';
import { MAX_PRICE, MAX_SCHEDULE_SEATS } from './tour-schedule-input.dto.js';

export class UpdateTourScheduleDto {
  @IsOptional()
  @IsDateString({}, { message: 'Ngày khởi hành không hợp lệ, định dạng YYYY-MM-DD' })
  departureDate?: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: 'Số chỗ tối đa phải là số nguyên' })
  @Min(1, { message: 'Số chỗ tối đa phải từ 1 trở lên' })
  @Max(MAX_SCHEDULE_SEATS, { message: 'Số chỗ tối đa không quá 10.000' })
  maxSeats?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: 'Số chỗ đã đặt phải là số nguyên' })
  @Min(0, { message: 'Số chỗ đã đặt không được âm' })
  bookedSeats?: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber({}, { message: 'Giá riêng của lịch phải là số' })
  @Min(0, { message: 'Giá riêng của lịch không được âm' })
  @Max(MAX_PRICE, { message: 'Giá riêng của lịch không quá 1.000.000.000đ' })
  priceOverride?: number | null;
}
