import { IsNotEmpty, IsString, MaxLength } from 'class-validator';
import { Trim } from '../../common/trim.decorator.js';

export const MAX_ITINERARY_DAYS = 30;

/** Một ngày trong lịch trình tour, theo đúng thứ tự gửi lên. */
export class TourItineraryDayDto {
  @Trim()
  @IsString({ message: 'Tiêu đề ngày không hợp lệ' })
  @IsNotEmpty({ message: 'Tiêu đề ngày không được để trống' })
  @MaxLength(200, { message: 'Tiêu đề ngày không quá 200 ký tự' })
  title: string;

  @Trim()
  @IsString({ message: 'Nội dung ngày không hợp lệ' })
  @MaxLength(2000, { message: 'Nội dung ngày không quá 2.000 ký tự' })
  description: string;
}
