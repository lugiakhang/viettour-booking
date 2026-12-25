import { Type } from 'class-transformer';
import {
  ArrayMaxSize,
  ArrayMinSize,
  IsArray,
  IsDateString,
  IsEmail,
  IsEnum,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUUID,
  Matches,
  MaxLength,
  ValidateNested,
} from 'class-validator';
import { PassengerType } from '../../entities/booking-detail.entity.js';
import { Trim } from '../../common/trim.decorator.js';
import { IsNotFutureDate } from '../../common/not-future-date.decorator.js';
import { NormalizePhone, VN_PHONE_REGEX } from '../../common/phone.js';

export class CreateBookingDetailDto {
  @Trim()
  @IsString({ message: 'Tên hành khách không hợp lệ' })
  @IsNotEmpty({ message: 'Tên hành khách không được để trống' })
  @MaxLength(100, { message: 'Tên hành khách không quá 100 ký tự' })
  passengerName: string;

  @IsOptional()
  @IsDateString({}, { message: 'Ngày sinh hành khách không hợp lệ' })
  @IsNotFutureDate({ message: 'Ngày sinh hành khách không được ở tương lai' })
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

  @IsOptional()
  @Trim()
  @IsString({ message: 'Họ tên người đặt không hợp lệ' })
  @IsNotEmpty({ message: 'Họ tên người đặt không được để trống' })
  @MaxLength(100, { message: 'Họ tên người đặt không quá 100 ký tự' })
  contactName?: string;

  @IsOptional()
  @NormalizePhone()
  @Matches(VN_PHONE_REGEX, { message: 'Số điện thoại người đặt không hợp lệ' })
  contactPhone?: string;

  @IsOptional()
  @Trim()
  @IsEmail({}, { message: 'Email người đặt không hợp lệ' })
  @MaxLength(255, { message: 'Email người đặt không quá 255 ký tự' })
  contactEmail?: string;
}
