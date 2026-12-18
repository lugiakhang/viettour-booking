import { Type } from 'class-transformer';
import { IsInt, IsOptional, Max, Min } from 'class-validator';

export class ListContactMessagesQueryDto {
  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: 'Số trang không hợp lệ' })
  @Min(1, { message: 'Số trang không hợp lệ' })
  page?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: 'Số tin mỗi trang phải từ 1 đến 100' })
  @Min(1, { message: 'Số tin mỗi trang phải từ 1 đến 100' })
  @Max(100, { message: 'Số tin mỗi trang phải từ 1 đến 100' })
  limit?: number;
}
