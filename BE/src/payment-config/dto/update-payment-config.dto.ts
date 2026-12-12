import { IsNotEmpty, IsString } from 'class-validator';

export class UpdatePaymentConfigDto {
  @IsString()
  @IsNotEmpty()
  bankBin: string;

  @IsString()
  @IsNotEmpty()
  bankName: string;

  @IsString()
  @IsNotEmpty()
  accountNo: string;

  @IsString()
  @IsNotEmpty()
  accountName: string;
}
