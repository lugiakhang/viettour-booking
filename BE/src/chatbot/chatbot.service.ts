import { Injectable, Logger, ServiceUnavailableException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ChatbotConfig } from '../entities/chatbot-config.entity.js';
import { UpdateChatbotConfigDto } from './dto/update-chatbot-config.dto.js';
import { ChatMessageDto } from './dto/chat-message.dto.js';

export const DEFAULT_SYSTEM_PROMPT =
  'Bạn là trợ lý tư vấn du lịch trong nước của VietTour. Hãy trả lời thân thiện, ngắn gọn bằng tiếng Việt.';

const NOT_READY_MESSAGE =
  'Chatbot hiện chưa sẵn sàng. Bạn vui lòng liên hệ VietTour qua trang Liên hệ để được hỗ trợ nhé.';
const UNAVAILABLE_MESSAGE =
  'Chatbot tạm thời không phản hồi, bạn vui lòng thử lại sau ít phút nhé.';

@Injectable()
export class ChatbotService {
  private readonly logger = new Logger(ChatbotService.name);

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
      throw new ServiceUnavailableException(NOT_READY_MESSAGE);
    }
    // 'openrouter/free' tự chọn 1 model miễn phí đang khả dụng — model cụ thể hay bị OpenRouter
    // gỡ bỏ/đổi theo thời gian (vd google/gemini-2.0-flash-exp:free đã ngừng phục vụ), dùng
    // router này để không phải sửa code mỗi khi danh sách model free thay đổi.
    const model = process.env.OPENROUTER_MODEL ?? 'openrouter/free';
    const messages = [
      // Prompt trong DB có thể rỗng/toàn dấu cách (dữ liệu cũ) — khi đó dùng prompt mặc định để bot không mất vai.
      { role: 'system', content: config.systemPrompt?.trim() || DEFAULT_SYSTEM_PROMPT },
      ...(dto.history ?? []).slice(-10),
      { role: 'user', content: dto.message },
    ];

    let response: Response;
    try {
      response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({ model, messages }),
      });
    } catch (error) {
      this.logger.error(`Không gọi được OpenRouter: ${String(error)}`);
      throw new ServiceUnavailableException(UNAVAILABLE_MESSAGE);
    }

    if (!response.ok) {
      this.logger.error(`OpenRouter trả lỗi ${response.status}: ${await response.text()}`);
      throw new ServiceUnavailableException(UNAVAILABLE_MESSAGE);
    }

    const data = (await response.json()) as {
      choices?: Array<{ message?: { content?: string } }>;
    };
    const reply = data.choices?.[0]?.message?.content ?? 'Xin lỗi, hiện tại tôi chưa thể trả lời.';

    return { reply, model };
  }
}
