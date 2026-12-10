import { Body, Controller, Get, Patch, Post, UseGuards } from '@nestjs/common';
import { ChatbotService } from './chatbot.service.js';
import { UpdateChatbotConfigDto } from './dto/update-chatbot-config.dto.js';
import { ChatMessageDto } from './dto/chat-message.dto.js';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import { RolesGuard } from '../auth/guards/roles.guard.js';
import { Roles } from '../auth/decorators/roles.decorator.js';
import { UserRole } from '../entities/user.entity.js';

@Controller()
export class ChatbotController {
  constructor(private readonly chatbotService: ChatbotService) {}

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  @Get('chatbot-config')
  getConfig() {
    return this.chatbotService.getConfig();
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  @Patch('chatbot-config')
  updateConfig(@Body() dto: UpdateChatbotConfigDto) {
    return this.chatbotService.updateConfig(dto);
  }

  @Post('chatbot/message')
  sendMessage(@Body() dto: ChatMessageDto) {
    return this.chatbotService.sendMessage(dto);
  }
}
