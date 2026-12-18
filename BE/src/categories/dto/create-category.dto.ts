import { IsEnum, IsNotEmpty, IsString, MaxLength } from 'class-validator';
import { Region } from '../../entities/category.entity.js';
import { Trim } from '../../common/trim.decorator.js';

export class CreateCategoryDto {
  @Trim()
  @IsString({ message: 'Tên danh mục không được để trống' })
  @IsNotEmpty({ message: 'Tên danh mục không được để trống' })
  @MaxLength(100, { message: 'Tên danh mục không quá 100 ký tự' })
  name: string;

  @IsEnum(Region, { message: 'Khu vực không hợp lệ' })
  region: Region;
}
