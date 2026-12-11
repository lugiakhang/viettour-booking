import { IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class UpdateChatbotConfigDto {
  @IsString()
  @IsNotEmpty()
  systemPrompt: string;

  @IsOptional()
  @IsString()
  apiKey?: string;
}
