import {
  IsDateString,
  IsEnum,
  IsNotEmpty,
  IsOptional,
  IsString,
  Matches,
  ValidateIf,
} from 'class-validator';
import { UserGender } from '../../entities/user.entity.js';
import { IsNotFutureDate } from '../../common/not-future-date.decorator.js';
import { NormalizePhone, VN_PHONE_REGEX } from '../../common/phone.js';

export class UpdateProfileDto {
  @IsOptional()
  @IsString({ message: 'Họ tên không hợp lệ' })
  @IsNotEmpty({ message: 'Họ tên không được để trống' })
  fullName?: string;

  // Cho phép để trống để xóa số điện thoại.
  @IsOptional()
  @NormalizePhone()
  @ValidateIf((_, value) => value !== '')
  @Matches(VN_PHONE_REGEX, { message: 'Số điện thoại không hợp lệ' })
  phone?: string;

  @IsOptional()
  @IsString({ message: 'Đường dẫn ảnh không hợp lệ' })
  avatarUrl?: string;

  @IsOptional()
  @IsDateString({}, { message: 'Ngày sinh không hợp lệ' })
  @IsNotFutureDate({ message: 'Ngày sinh không được ở tương lai' })
  dateOfBirth?: string;

  @IsOptional()
  @IsEnum(UserGender, { message: 'Giới tính không hợp lệ' })
  gender?: UserGender;

  @IsOptional()
  @IsString({ message: 'Địa chỉ không hợp lệ' })
  address?: string;
}
