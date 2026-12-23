import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ContactMessage } from '../entities/contact-message.entity.js';
import { CreateContactMessageDto } from './dto/create-contact-message.dto.js';
import { ListContactMessagesQueryDto } from './dto/list-contact-messages-query.dto.js';

@Injectable()
export class ContactService {
  constructor(
    @InjectRepository(ContactMessage)
    private readonly contactMessageRepository: Repository<ContactMessage>,
  ) {}

  create(dto: CreateContactMessageDto) {
    const entity = this.contactMessageRepository.create(dto);
    return this.contactMessageRepository.save(entity);
  }

  async findAll(query: ListContactMessagesQueryDto = {}) {
    const page = query.page ?? 1;
    const limit = query.limit ?? 20;
    const [items, total] = await this.contactMessageRepository.findAndCount({
      order: { createdAt: 'DESC', id: 'DESC' },
      skip: (page - 1) * limit,
      take: limit,
    });
    const unreadCount = await this.contactMessageRepository.count({ where: { isRead: false } });
    return {
      items,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
        unreadCount,
      },
    };
  }

  async markAsRead(id: string) {
    const message = await this.contactMessageRepository.findOne({ where: { id } });
    if (!message) {
      throw new NotFoundException('Tin nhắn liên hệ không tồn tại');
    }
    message.isRead = true;
    return this.contactMessageRepository.save(message);
  }
}
