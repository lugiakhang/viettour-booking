import { IsEnum, IsNotEmpty, IsOptional, IsString } from 'class-validator';
import { Region } from '../../entities/category.entity.js';

export class UpdateCategoryDto {
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  name?: string;

  @IsOptional()
  @IsEnum(Region)
  region?: Region;
}
