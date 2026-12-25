import { Type } from 'class-transformer';
import {
  ArrayMaxSize,
  IsArray,
  IsEnum,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  IsUUID,
  Max,
  MaxLength,
  Min,
  ValidateNested,
} from 'class-validator';
import { TourStatus } from '../../entities/tour.entity.js';
import { Trim } from '../../common/trim.decorator.js';
import { MAX_PRICE, TourScheduleInputDto } from './tour-schedule-input.dto.js';
import { MAX_ITINERARY_DAYS, TourItineraryDayDto } from './tour-itinerary-day.dto.js';

export class CreateTourDto {
  @Trim()
  @IsString({ message: 'Tên tour không hợp lệ' })
  @IsNotEmpty({ message: 'Tên tour không được để trống' })
  @MaxLength(200, { message: 'Tên tour không quá 200 ký tự' })
  name: string;

  @Trim()
  @IsString({ message: 'Mô tả tour không hợp lệ' })
  @IsNotEmpty({ message: 'Mô tả tour không được để trống' })
  @MaxLength(10000, { message: 'Mô tả tour không quá 10.000 ký tự' })
  description: string;

  @Type(() => Number)
  @IsNumber({}, { message: 'Giá tour phải là số' })
  @Min(0, { message: 'Giá tour không được âm' })
  @Max(MAX_PRICE, { message: 'Giá tour không quá 1.000.000.000đ' })
  price: number;

  @IsUUID('all', { message: 'Vui lòng chọn danh mục hợp lệ' })
  categoryId: string;

  @IsOptional()
  @IsString({ message: 'Đường dẫn ảnh không hợp lệ' })
  @MaxLength(500, { message: 'Đường dẫn ảnh không quá 500 ký tự' })
  thumbnailUrl?: string;

  @IsOptional()
  @Trim()
  @IsString({ message: 'Mô tả ngắn không hợp lệ' })
  @MaxLength(200, { message: 'Mô tả ngắn không quá 200 ký tự' })
  subtitle?: string;

  @IsOptional()
  @Trim()
  @IsString({ message: 'Thời lượng không hợp lệ' })
  @MaxLength(100, { message: 'Thời lượng không quá 100 ký tự' })
  durationLabel?: string;

  @IsOptional()
  @IsEnum(TourStatus, { message: 'Trạng thái tour không hợp lệ' })
  status?: TourStatus;

  @IsOptional()
  @IsArray({ message: 'Lịch trình không hợp lệ' })
  @ArrayMaxSize(MAX_ITINERARY_DAYS, { message: `Tối đa ${MAX_ITINERARY_DAYS} ngày lịch trình` })
  @ValidateNested({ each: true })
  @Type(() => TourItineraryDayDto)
  itinerary?: TourItineraryDayDto[];

  /** Lịch khởi hành lưu cùng tour trong MỘT giao dịch: lỗi ở bất kỳ lịch nào thì không tạo gì cả. */
  @IsOptional()
  @IsArray({ message: 'Danh sách lịch khởi hành không hợp lệ' })
  @ArrayMaxSize(100, { message: 'Tối đa 100 lịch khởi hành mỗi lần lưu' })
  @ValidateNested({ each: true })
  @Type(() => TourScheduleInputDto)
  schedules?: TourScheduleInputDto[];
}
