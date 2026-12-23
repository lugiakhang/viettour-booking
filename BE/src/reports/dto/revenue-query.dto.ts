import { IsOptional, Matches } from 'class-validator';

const DAY_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
const DAY_MESSAGE = 'Ngày không hợp lệ, định dạng YYYY-MM-DD';

/** Khoảng ngày `YYYY-MM-DD` (theo ngày giờ Việt Nam) dùng chung cho mọi endpoint báo cáo. */
export class RevenueQueryDto {
  @IsOptional()
  @Matches(DAY_PATTERN, { message: DAY_MESSAGE })
  from?: string;

  @IsOptional()
  @Matches(DAY_PATTERN, { message: DAY_MESSAGE })
  to?: string;
}
