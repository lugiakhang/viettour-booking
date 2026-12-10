import { IsNotEmpty, IsString } from 'class-validator';

export class UpdateChatbotConfigDto {
  @IsString()
  @IsNotEmpty()
  systemPrompt: string;
}
