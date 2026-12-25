import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { QueryFailedError, Repository } from 'typeorm';
import { User } from '../entities/user.entity.js';
import { UpdateProfileDto } from './dto/update-profile.dto.js';
import { AdminUpdateUserDto } from './dto/admin-update-user.dto.js';
import { QueryUserDto } from './dto/query-user.dto.js';

const FOREIGN_KEY_VIOLATION = '23503';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
  ) {}

  private sanitizeUser(user: User) {
    const { passwordHash: _passwordHash, resetToken: _resetToken, resetTokenExpiresAt: _expiresAt, ...safe } = user;
    return safe;
  }

  async findAll(query: QueryUserDto) {
    const users = await this.userRepository.find({
      where: query.role ? { role: query.role } : {},
      order: { createdAt: 'DESC' },
    });
    return users.map((u) => this.sanitizeUser(u));
  }

  async findOne(id: string) {
    const user = await this.userRepository.findOne({ where: { id } });
    if (!user) {
      throw new NotFoundException('Người dùng không tồn tại');
    }
    return this.sanitizeUser(user);
  }

  async updateMe(userId: string, dto: UpdateProfileDto) {
    const user = await this.userRepository.findOne({ where: { id: userId } });
    if (!user) {
      throw new NotFoundException('Người dùng không tồn tại');
    }

    if (dto.fullName !== undefined) user.fullName = dto.fullName;
    if (dto.phone !== undefined) user.phone = dto.phone;
    if (dto.avatarUrl !== undefined) user.avatarUrl = dto.avatarUrl;
    if (dto.dateOfBirth !== undefined) user.dateOfBirth = dto.dateOfBirth;
    if (dto.gender !== undefined) user.gender = dto.gender;
    if (dto.address !== undefined) user.address = dto.address;

    const saved = await this.userRepository.save(user);
    return this.sanitizeUser(saved);
  }

  async updateAvatar(userId: string, avatarUrl: string) {
    const user = await this.userRepository.findOne({ where: { id: userId } });
    if (!user) {
      throw new NotFoundException('Người dùng không tồn tại');
    }
    user.avatarUrl = avatarUrl;
    const saved = await this.userRepository.save(user);
    return this.sanitizeUser(saved);
  }

  async adminUpdate(id: string, dto: AdminUpdateUserDto) {
    // Một câu UPDATE chỉ đụng đúng cột được gửi lên (không đọc-sửa-ghi cả dòng), nên hai
    // yêu cầu chạy song song không ghi đè cột của nhau, và phản hồi luôn là trạng thái SAU khi lưu
    // do chính yêu cầu này ghi (không phải bản cũ đọc trước đó).
    const changes: Partial<Pick<User, 'role' | 'isActive'>> = {};
    if (dto.role !== undefined) changes.role = dto.role;
    if (dto.isActive !== undefined) changes.isActive = dto.isActive;

    if (Object.keys(changes).length === 0) {
      return this.findOne(id);
    }

    // Đọc lại bằng repository (không dùng RETURNING thô) để cột `date` không bị lùi 1 ngày. Cùng một
    // giao dịch nên dòng còn bị khóa: yêu cầu song song không chen vào giữa lúc ghi và lúc đọc.
    const user = await this.userRepository.manager.transaction(async (manager) => {
      await manager.createQueryBuilder().update(User).set(changes).where('id = :id', { id }).execute();
      return manager.findOne(User, { where: { id } });
    });
    if (!user) {
      throw new NotFoundException('Người dùng không tồn tại');
    }
    return this.sanitizeUser(user);
  }

  async remove(id: string, currentUserId: string) {
    if (id === currentUserId) {
      throw new BadRequestException('Không thể tự xóa tài khoản đang đăng nhập');
    }
    const user = await this.userRepository.findOne({ where: { id } });
    if (!user) {
      throw new NotFoundException('Người dùng không tồn tại');
    }

    try {
      await this.userRepository.remove(user);
    } catch (err) {
      // Đơn đặt, đánh giá, biên lai đã duyệt còn trỏ tới tài khoản: giữ lại lịch sử, không xóa dây chuyền.
      if (
        err instanceof QueryFailedError &&
        (err.driverError as { code?: string }).code === FOREIGN_KEY_VIOLATION
      ) {
        throw new BadRequestException(
          'Không thể xóa tài khoản đã có đơn đặt, đánh giá hoặc lượt duyệt biên lai. Hãy khóa tài khoản thay vì xóa.',
        );
      }
      throw err;
    }
    return { message: 'Đã xóa tài khoản' };
  }
}
