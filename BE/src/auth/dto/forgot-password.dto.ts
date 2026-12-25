import { IsEmail } from 'class-validator';
import { NormalizeEmail } from '../../common/email.decorator.js';

export class ForgotPasswordDto {
  @NormalizeEmail()
  @IsEmail({}, { message: 'Email không hợp lệ' })
  email: string;
}
