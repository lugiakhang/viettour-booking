import { IsEnum, IsNotEmpty, IsString } from 'class-validator';
import { Region } from '../../entities/category.entity.js';

export class CreateCategoryDto {
  @IsString()
  @IsNotEmpty()
  name: string;

  @IsEnum(Region)
  region: Region;
}
