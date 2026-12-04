import { Type } from 'class-transformer';
import { IsDateString, IsInt, IsNumber, IsOptional, Min } from 'class-validator';

export class CreateTourScheduleDto {
  @IsDateString()
  departureDate: string;

  @Type(() => Number)
  @IsInt()
  @Min(1)
  maxSeats: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  bookedSeats?: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  priceOverride?: number;
}
