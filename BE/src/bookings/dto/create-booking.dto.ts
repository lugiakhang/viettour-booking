import { Type } from 'class-transformer';
import {
  ArrayMinSize,
  IsArray,
  IsDateString,
  IsEnum,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUUID,
  ValidateNested,
} from 'class-validator';
import { PassengerType } from '../../entities/booking-detail.entity.js';

export class CreateBookingDetailDto {
  @IsString()
  @IsNotEmpty()
  passengerName: string;

  @IsOptional()
  @IsDateString()
  passengerDob?: string;

  @IsEnum(PassengerType)
  passengerType: PassengerType;
}

export class CreateBookingDto {
  @IsUUID()
  tourScheduleId: string;

  @IsArray()
  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  @Type(() => CreateBookingDetailDto)
  details: CreateBookingDetailDto[];

  @IsOptional()
  @IsString()
  note?: string;
}
