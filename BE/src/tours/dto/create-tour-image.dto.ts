import { IsNotEmpty, IsString } from 'class-validator';

export class CreateTourImageDto {
  @IsString()
  @IsNotEmpty()
  imageUrl: string;
}
