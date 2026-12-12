import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import { Booking, BookingStatus } from '../entities/booking.entity.js';
import { PaymentProof, ReviewStatus } from '../entities/payment-proof.entity.js';
import { User, UserRole } from '../entities/user.entity.js';
import { PaymentConfigService } from '../payment-config/payment-config.service.js';
import { ReviewPaymentProofDto } from './dto/review-payment-proof.dto.js';

@Injectable()
export class PaymentsService {
  constructor(
    private readonly dataSource: DataSource,
    @InjectRepository(Booking)
    private readonly bookingRepository: Repository<Booking>,
    @InjectRepository(PaymentProof)
    private readonly paymentProofRepository: Repository<PaymentProof>,
    private readonly paymentConfigService: PaymentConfigService,
  ) {}

  async generatePaymentQr(bookingId: string, user: { id: string; role: UserRole }) {
    const booking = await this.bookingRepository.findOne({
      where: { id: bookingId },
      relations: { user: true },
    });
    if (!booking) {
      throw new NotFoundException('Đơn đặt tour không tồn tại');
    }
    if (user.role === UserRole.CUSTOMER && booking.user.id !== user.id) {
      throw new ForbiddenException('Bạn không có quyền xem thông tin thanh toán của đơn này');
    }

    const config = await this.paymentConfigService.getConfigEntity();
    const amount = Number(booking.totalPrice);
    const content = booking.bookingCode;

    const qrDataUrl =
      `https://img.vietqr.io/image/${config.bankBin}-${config.accountNo}-qr_only.png` +
      `?amount=${amount}&addInfo=${encodeURIComponent(content)}&accountName=${encodeURIComponent(config.accountName)}`;

    return {
      bookingId: booking.id,
      bookingCode: booking.bookingCode,
      qrDataUrl,
      bankInfo: {
        bankId: config.bankName,
        accountNo: config.accountNo,
        accountName: config.accountName,
        amount,
        content,
      },
    };
  }

  async uploadPaymentProof(bookingId: string, userId: string, file?: Express.Multer.File) {
    if (!file) {
      throw new BadRequestException('Vui lòng tải lên ảnh biên lai chuyển khoản');
    }

    const booking = await this.bookingRepository.findOne({
      where: { id: bookingId },
      relations: { user: true, paymentProof: true },
    });
    if (!booking) {
      throw new NotFoundException('Đơn đặt tour không tồn tại');
    }
    if (booking.user.id !== userId) {
      throw new ForbiddenException('Bạn chỉ được tải biên lai cho đơn của chính mình');
    }
    if (booking.status === BookingStatus.CANCELLED || booking.status === BookingStatus.REJECTED) {
      throw new BadRequestException('Đơn đặt tour đã bị hủy hoặc từ chối');
    }

    const imageUrl = `/uploads/payment-proofs/${file.filename}`;

    if (booking.paymentProof) {
      booking.paymentProof.imageUrl = imageUrl;
      booking.paymentProof.reviewStatus = ReviewStatus.PENDING;
      booking.paymentProof.reviewedBy = null;
      booking.paymentProof.reviewedAt = null;
      return this.paymentProofRepository.save(booking.paymentProof);
    }

    const proof = this.paymentProofRepository.create({
      booking,
      imageUrl,
      reviewStatus: ReviewStatus.PENDING,
    });
    return this.paymentProofRepository.save(proof);
  }

  async reviewPaymentProof(proofId: string, reviewerId: string, dto: ReviewPaymentProofDto) {
    return this.dataSource.transaction(async (manager) => {
      const proof = await manager.getRepository(PaymentProof).findOne({
        where: { id: proofId },
        relations: { booking: true },
      });
      if (!proof) {
        throw new NotFoundException('Biên lai thanh toán không tồn tại');
      }

      proof.reviewStatus = dto.reviewStatus;
      proof.reviewedBy = { id: reviewerId } as User;
      proof.reviewedAt = new Date();
      const savedProof = await manager.getRepository(PaymentProof).save(proof);

      if (dto.reviewStatus === ReviewStatus.APPROVED && proof.booking) {
        proof.booking.status = BookingStatus.CONFIRMED;
        await manager.getRepository(Booking).save(proof.booking);
      }

      return savedProof;
    });
  }
}
