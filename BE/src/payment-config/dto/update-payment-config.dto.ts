import { IsNotEmpty, IsString, Matches, MaxLength } from 'class-validator';
import { Trim } from '../../common/trim.decorator.js';

export class UpdatePaymentConfigDto {
  @Trim()
  @IsString({ message: 'Mã BIN ngân hàng gồm 6 chữ số' })
  @Matches(/^\d{6}$/, { message: 'Mã BIN ngân hàng gồm 6 chữ số' })
  bankBin: string;

  @Trim()
  @IsString({ message: 'Tên ngân hàng không được để trống' })
  @IsNotEmpty({ message: 'Tên ngân hàng không được để trống' })
  @MaxLength(100, { message: 'Tên ngân hàng không quá 100 ký tự' })
  bankName: string;

  @Trim()
  @IsString({ message: 'Số tài khoản gồm 6–19 chữ số' })
  @Matches(/^\d{6,19}$/, { message: 'Số tài khoản gồm 6–19 chữ số' })
  accountNo: string;

  @Trim()
  @IsString({ message: 'Tên chủ tài khoản không được để trống' })
  @IsNotEmpty({ message: 'Tên chủ tài khoản không được để trống' })
  @MaxLength(100, { message: 'Tên chủ tài khoản không quá 100 ký tự' })
  accountName: string;
}
