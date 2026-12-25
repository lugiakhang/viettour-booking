import { Type } from 'class-transformer';
import {
  IsEnum,
  IsInt,
  IsISO8601,
  IsOptional,
  IsString,
  IsUUID,
  Matches,
  Max,
  Min,
} from 'class-validator';
import { Region } from '../../entities/category.entity.js';
import { TourStatus } from '../../entities/tour.entity.js';

export class QueryTourDto {
  @IsOptional()
  @IsUUID('all', { message: 'Danh mục không hợp lệ' })
  categoryId?: string;

  @IsOptional()
  @IsEnum(Region, { message: 'Vùng miền không hợp lệ' })
  region?: Region;

  @IsOptional()
  @IsEnum(TourStatus, { message: 'Trạng thái không hợp lệ' })
  status?: TourStatus;

  @IsOptional()
  @IsString({ message: 'Từ khóa không hợp lệ' })
  search?: string;

  /** Chỉ lấy tour còn chỗ có lịch khởi hành từ ngày này trở đi (YYYY-MM-DD). */
  @IsOptional()
  @Matches(/^\d{4}-\d{2}-\d{2}$/, { message: 'Ngày khởi hành phải có dạng YYYY-MM-DD' })
  @IsISO8601({ strict: true }, { message: 'Ngày khởi hành không hợp lệ' })
  departureFrom?: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page?: number = 1;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100)
  limit?: number = 12;
}
