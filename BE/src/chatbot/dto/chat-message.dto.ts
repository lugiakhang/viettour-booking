import { Type } from 'class-transformer';
import {
  IsArray,
  IsIn,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
  ValidateNested,
} from 'class-validator';
import { Trim } from '../../common/trim.decorator.js';

export class ChatHistoryItemDto {
  @IsIn(['user', 'assistant'], { message: 'Lịch sử hội thoại không hợp lệ' })
  role: 'user' | 'assistant';

  @IsString({ message: 'Lịch sử hội thoại không hợp lệ' })
  @IsNotEmpty({ message: 'Lịch sử hội thoại không hợp lệ' })
  content: string;
}

export class ChatMessageDto {
  @Trim()
  @IsString({ message: 'Vui lòng nhập nội dung tin nhắn' })
  @IsNotEmpty({ message: 'Vui lòng nhập nội dung tin nhắn' })
  @MaxLength(5000, { message: 'Tin nhắn không quá 5000 ký tự' })
  message: string;

  @IsOptional()
  @IsArray({ message: 'Lịch sử hội thoại không hợp lệ' })
  @ValidateNested({ each: true })
  @Type(() => ChatHistoryItemDto)
  history?: ChatHistoryItemDto[];
}
