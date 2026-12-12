import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ContactMessage } from '../entities/contact-message.entity.js';
import { CreateContactMessageDto } from './dto/create-contact-message.dto.js';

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

  findAll() {
    return this.contactMessageRepository.find({ order: { createdAt: 'DESC' } });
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
