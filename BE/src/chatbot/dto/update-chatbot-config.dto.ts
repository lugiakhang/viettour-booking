import { IsNotEmpty, IsOptional, IsString, MaxLength } from 'class-validator';
import { Trim } from '../../common/trim.decorator.js';

export class UpdateChatbotConfigDto {
  @Trim()
  @IsString({ message: 'Prompt không được để trống' })
  @IsNotEmpty({ message: 'Prompt không được để trống' })
  @MaxLength(4000, { message: 'Prompt không quá 4000 ký tự' })
  systemPrompt: string;

  @IsOptional()
  @Trim()
  @IsString({ message: 'API key không hợp lệ' })
  apiKey?: string;
}
