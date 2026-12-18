import { Type } from 'class-transformer';
import {
  ArrayMaxSize,
  ArrayMinSize,
  IsArray,
  IsDateString,
  IsEnum,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUUID,
  MaxLength,
  ValidateNested,
} from 'class-validator';
import { PassengerType } from '../../entities/booking-detail.entity.js';
import { Trim } from '../../common/trim.decorator.js';

export class CreateBookingDetailDto {
  @Trim()
  @IsString({ message: 'Tên hành khách không hợp lệ' })
  @IsNotEmpty({ message: 'Tên hành khách không được để trống' })
  @MaxLength(100, { message: 'Tên hành khách không quá 100 ký tự' })
  passengerName: string;

  @IsOptional()
  @IsDateString({}, { message: 'Ngày sinh hành khách không hợp lệ' })
  passengerDob?: string;

  @IsEnum(PassengerType, { message: 'Loại hành khách không hợp lệ' })
  passengerType: PassengerType;
}

export class CreateBookingDto {
  @IsUUID('all', { message: 'Lịch khởi hành không hợp lệ' })
  tourScheduleId: string;

  @IsArray({ message: 'Danh sách hành khách không hợp lệ' })
  @ArrayMinSize(1, { message: 'Đơn đặt tour phải có ít nhất 1 hành khách' })
  @ArrayMaxSize(50, { message: 'Mỗi đơn tối đa 50 hành khách' })
  @ValidateNested({ each: true })
  @Type(() => CreateBookingDetailDto)
  details: CreateBookingDetailDto[];

  @IsOptional()
  @Trim()
  @IsString({ message: 'Ghi chú không hợp lệ' })
  @MaxLength(1000, { message: 'Ghi chú không quá 1000 ký tự' })
  note?: string;
}
