import { Injectable, ServiceUnavailableException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ChatbotConfig } from '../entities/chatbot-config.entity.js';
import { UpdateChatbotConfigDto } from './dto/update-chatbot-config.dto.js';
import { ChatMessageDto } from './dto/chat-message.dto.js';

const DEFAULT_SYSTEM_PROMPT =
  'Bạn là trợ lý tư vấn du lịch trong nước của VietTour. Hãy trả lời thân thiện, ngắn gọn bằng tiếng Việt về lịch trình, giá tour và hướng dẫn đặt tour.';

@Injectable()
export class ChatbotService {
  constructor(
    @InjectRepository(ChatbotConfig)
    private readonly configRepository: Repository<ChatbotConfig>,
  ) {}

  private async getConfigEntity() {
    const configs = await this.configRepository.find({ take: 1 });
    if (configs.length > 0) {
      return configs[0];
    }
    const created = this.configRepository.create({ systemPrompt: DEFAULT_SYSTEM_PROMPT });
    return this.configRepository.save(created);
  }

  async getConfig() {
    const config = await this.getConfigEntity();
    return {
      id: config.id,
      systemPrompt: config.systemPrompt,
      hasApiKey: Boolean(config.apiKey || process.env.OPENROUTER_API_KEY),
      updatedAt: config.updatedAt,
    };
  }

  async updateConfig(dto: UpdateChatbotConfigDto) {
    const config = await this.getConfigEntity();
    config.systemPrompt = dto.systemPrompt;
    if (dto.apiKey) {
      config.apiKey = dto.apiKey;
    }
    await this.configRepository.save(config);
    return this.getConfig();
  }

  async sendMessage(dto: ChatMessageDto) {
    const config = await this.getConfigEntity();
    const apiKey = config.apiKey || process.env.OPENROUTER_API_KEY;
    if (!apiKey) {
      throw new ServiceUnavailableException('Chưa cấu hình OPENROUTER_API_KEY');
    }
    // 'openrouter/free' tự chọn 1 model miễn phí đang khả dụng — model cụ thể hay bị OpenRouter
    // gỡ bỏ/đổi theo thời gian (vd google/gemini-2.0-flash-exp:free đã ngừng phục vụ), dùng
    // router này để không phải sửa code mỗi khi danh sách model free thay đổi.
    const model = process.env.OPENROUTER_MODEL ?? 'openrouter/free';
    const messages = [
      { role: 'system', content: config.systemPrompt },
      ...(dto.history ?? []).slice(-10),
      { role: 'user', content: dto.message },
    ];

    const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({ model, messages }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new ServiceUnavailableException(`Lỗi gọi OpenRouter: ${errorText}`);
    }

    const data = (await response.json()) as {
      choices?: Array<{ message?: { content?: string } }>;
    };
    const reply = data.choices?.[0]?.message?.content ?? 'Xin lỗi, hiện tại tôi chưa thể trả lời.';

    return { reply, model };
  }
}
