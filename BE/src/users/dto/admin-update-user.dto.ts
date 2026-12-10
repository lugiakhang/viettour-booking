import { IsBoolean, IsEnum, IsOptional } from 'class-validator';
import { UserRole } from '../../entities/user.entity.js';

export class AdminUpdateUserDto {
  @IsOptional()
  @IsEnum(UserRole)
  role?: UserRole;

  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}
