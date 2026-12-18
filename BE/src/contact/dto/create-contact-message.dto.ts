import { Transform } from 'class-transformer';
import { IsEmail, IsNotEmpty, IsString, Matches, MaxLength } from 'class-validator';
import { Trim } from '../../common/trim.decorator.js';

/** Bỏ dấu cách, gạch ngang và dấu chấm trong số điện thoại trước khi kiểm tra. */
const NormalizePhone = () =>
  Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.replace(/[\s\-.]/g, '') : value,
  );

export class CreateContactMessageDto {
  @Trim()
  @IsString({ message: 'Họ tên không được để trống' })
  @IsNotEmpty({ message: 'Họ tên không được để trống' })
  @MaxLength(100, { message: 'Họ tên không quá 100 ký tự' })
  fullName: string;

  @Trim()
  @IsEmail({}, { message: 'Email không hợp lệ' })
  @MaxLength(255, { message: 'Email không quá 255 ký tự' })
  email: string;

  @NormalizePhone()
  @IsString({ message: 'Số điện thoại không hợp lệ' })
  @Matches(/^(0|\+84)\d{9}$/, { message: 'Số điện thoại không hợp lệ' })
  phone: string;

  @Trim()
  @IsString({ message: 'Chủ đề không được để trống' })
  @IsNotEmpty({ message: 'Chủ đề không được để trống' })
  @MaxLength(200, { message: 'Chủ đề không quá 200 ký tự' })
  subject: string;

  @Trim()
  @IsString({ message: 'Nội dung không được để trống' })
  @IsNotEmpty({ message: 'Nội dung không được để trống' })
  @MaxLength(2000, { message: 'Nội dung không quá 2000 ký tự' })
  message: string;
}
