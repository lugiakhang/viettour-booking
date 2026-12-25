import { BadRequestException, ConflictException, Injectable, Logger, NotFoundException, UnauthorizedException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Raw, Repository } from 'typeorm';
import { JwtService } from '@nestjs/jwt';
import { randomBytes } from 'node:crypto';
import * as bcrypt from 'bcrypt';
import { User } from '../entities/user.entity.js';
import { RegisterDto } from './dto/register.dto.js';
import { LoginDto } from './dto/login.dto.js';
import { ForgotPasswordDto } from './dto/forgot-password.dto.js';
import { ResetPasswordDto } from './dto/reset-password.dto.js';

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);

  constructor(
    @InjectRepository(User) private readonly userRepository: Repository<User>,
    private readonly jwtService: JwtService,
  ) {}

  /**
   * Tìm theo email không phân biệt hoa thường (`email` đã được DTO đưa về chữ thường). Trả mảng vì
   * dữ liệu cũ có thể còn 2 tài khoản chỉ khác hoa thường; tài khoản lưu đúng chữ thường đứng đầu.
   */
  private async findByEmail(email: string) {
    const users = await this.userRepository.find({
      where: { email: Raw((column) => `LOWER(${column}) = :email`, { email }) },
      order: { createdAt: 'ASC' },
    });
    return users.sort((a, b) => Number(b.email === email) - Number(a.email === email));
  }

  async register(dto: RegisterDto) {
    const [existing] = await this.findByEmail(dto.email);
    if (existing) {
      throw new ConflictException('Email đã được sử dụng');
    }

    const passwordHash = await bcrypt.hash(dto.password, 10);
    const user = this.userRepository.create({
      fullName: dto.fullName,
      email: dto.email,
      passwordHash,
      phone: dto.phone,
    });
    await this.userRepository.save(user);

    return this.buildAuthResponse(user);
  }

  async login(dto: LoginDto) {
    let user: User | undefined;
    for (const candidate of await this.findByEmail(dto.email)) {
      if (await bcrypt.compare(dto.password, candidate.passwordHash)) {
        user = candidate;
        break;
      }
    }
    if (!user) {
      throw new UnauthorizedException('Email hoặc mật khẩu không đúng');
    }
    if (!user.isActive) {
      throw new UnauthorizedException('Tài khoản đã bị khóa');
    }

    return this.buildAuthResponse(user);
  }

  async forgotPassword(dto: ForgotPasswordDto) {
    const [user] = await this.findByEmail(dto.email);
    if (!user) {
      throw new NotFoundException('Email không tồn tại trong hệ thống');
    }

    const resetToken = randomBytes(24).toString('hex');
    user.resetToken = resetToken;
    user.resetTokenExpiresAt = new Date(Date.now() + 15 * 60 * 1000);
    await this.userRepository.save(user);

    // Đồ án chưa gửi email thật: mã chỉ ghi ra cửa sổ chạy backend, không trả về cho trình duyệt.
    this.logger.log(`[GIẢ LẬP EMAIL] Mã đặt lại mật khẩu của ${user.email}: ${resetToken}`);

    return {
      message: 'Đã gửi mã đặt lại mật khẩu (giả lập gửi email)',
      expiresAt: user.resetTokenExpiresAt,
    };
  }

  async resetPassword(dto: ResetPasswordDto) {
    const user = await this.userRepository.findOne({ where: { resetToken: dto.token } });
    if (!user || !user.resetTokenExpiresAt || user.resetTokenExpiresAt.getTime() < Date.now()) {
      throw new BadRequestException('Token đặt lại mật khẩu không hợp lệ hoặc đã hết hạn');
    }

    user.passwordHash = await bcrypt.hash(dto.newPassword, 10);
    user.resetToken = null;
    user.resetTokenExpiresAt = null;
    await this.userRepository.save(user);

    return { message: 'Đặt lại mật khẩu thành công' };
  }

  private buildAuthResponse(user: User) {
    const payload = { sub: user.id, email: user.email, role: user.role };
    return {
      accessToken: this.jwtService.sign(payload),
      user: {
        id: user.id,
        fullName: user.fullName,
        email: user.email,
        role: user.role,
      },
    };
  }
}
