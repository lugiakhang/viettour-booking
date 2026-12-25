import { IsEmail, IsNotEmpty } from 'class-validator';
import { NormalizeEmail } from '../../common/email.decorator.js';

export class LoginDto {
  @NormalizeEmail()
  @IsEmail({}, { message: 'Email không hợp lệ' })
  email: string;

  @IsNotEmpty({ message: 'Mật khẩu không được để trống' })
  password: string;
}
