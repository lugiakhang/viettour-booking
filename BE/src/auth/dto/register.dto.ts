import { IsEmail, IsNotEmpty, IsOptional, Matches, MinLength, ValidateIf } from 'class-validator';
import { NormalizeEmail } from '../../common/email.decorator.js';
import { NormalizePhone, VN_PHONE_REGEX } from '../../common/phone.js';

export class RegisterDto {
  @IsNotEmpty({ message: 'Họ tên không được để trống' })
  fullName: string;

  @NormalizeEmail()
  @IsEmail({}, { message: 'Email không hợp lệ' })
  email: string;

  @MinLength(6, { message: 'Mật khẩu phải có ít nhất 6 ký tự' })
  password: string;

  @IsOptional()
  @NormalizePhone()
  @ValidateIf((_, value) => value !== '')
  @Matches(VN_PHONE_REGEX, { message: 'Số điện thoại không hợp lệ' })
  phone?: string;
}
