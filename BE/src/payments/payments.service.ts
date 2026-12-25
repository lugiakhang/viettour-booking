import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import { createReadStream, existsSync } from 'node:fs';
import { unlink } from 'node:fs/promises';
import { basename, extname, join } from 'node:path';
import { Booking, BookingStatus } from '../entities/booking.entity.js';
import { PaymentProof, ReviewStatus } from '../entities/payment-proof.entity.js';
import { User, UserRole } from '../entities/user.entity.js';
import { PaymentConfigService } from '../payment-config/payment-config.service.js';
import { ReviewPaymentProofDto } from './dto/review-payment-proof.dto.js';
import { BOOKING_STATUS_LABEL, assertTransition } from '../bookings/booking-status.js';

export const PROOF_UPLOAD_DIR = join(process.cwd(), 'uploads', 'payment-proofs');

// Đuôi file do người tải lên đặt: chỉ trả đúng kiểu ảnh, đuôi khác (.html, .svg...) trả dạng nhị phân
// để trình duyệt không chạy nội dung bên trong khi mở ở tab mới.
const IMAGE_TYPES: Record<string, string> = {
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.webp': 'image/webp',
  '.bmp': 'image/bmp',
  '.avif': 'image/avif',
};

const proofPath = (imageUrl: string) => join(PROOF_UPLOAD_DIR, basename(imageUrl));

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

  async getPaymentProofImage(bookingId: string, user: { id: string; role: UserRole }) {
    const booking = await this.bookingRepository.findOne({
      where: { id: bookingId },
      relations: { user: true, paymentProof: true },
    });
    if (!booking) {
      throw new NotFoundException('Đơn đặt tour không tồn tại');
    }
    if (user.role === UserRole.CUSTOMER && booking.user.id !== user.id) {
      throw new ForbiddenException('Bạn không có quyền xem biên lai của đơn này');
    }
    const path = booking.paymentProof && proofPath(booking.paymentProof.imageUrl);
    if (!path || !existsSync(path)) {
      throw new NotFoundException('Không tìm thấy ảnh biên lai');
    }
    const type = IMAGE_TYPES[extname(path).toLowerCase()] ?? 'application/octet-stream';
    return { stream: createReadStream(path), type };
  }

  async uploadPaymentProof(bookingId: string, userId: string, file?: Express.Multer.File) {
    if (!file) {
      throw new BadRequestException('Vui lòng tải lên ảnh biên lai chuyển khoản');
    }

    let replacedImageUrl: string | undefined;
    try {
      const saved = await this.dataSource.transaction(async (manager) => {
        // Khóa dòng đơn để biên lai không bị đổi chen vào lúc nhân viên đang duyệt/từ chối đơn.
        const locked = await manager
          .getRepository(Booking)
          .createQueryBuilder('booking')
          .setLock('pessimistic_write')
          .where('booking.id = :id', { id: bookingId })
          .getOne();
        if (!locked) {
          throw new NotFoundException('Đơn đặt tour không tồn tại');
        }
        const booking = await manager.getRepository(Booking).findOne({
          where: { id: bookingId },
          relations: { user: true, paymentProof: true },
        });
        if (!booking) {
          throw new NotFoundException('Đơn đặt tour không tồn tại');
        }
        if (booking.user.id !== userId) {
          throw new ForbiddenException('Bạn chỉ được tải biên lai cho đơn của chính mình');
        }
        if (booking.status !== BookingStatus.PENDING) {
          throw new BadRequestException(
            `Đơn đang ở trạng thái "${BOOKING_STATUS_LABEL[booking.status]}", chỉ đơn đang chờ duyệt mới được tải hoặc thay biên lai`,
          );
        }

        const imageUrl = `/uploads/payment-proofs/${file.filename}`;
        const proofRepo = manager.getRepository(PaymentProof);

        if (booking.paymentProof) {
          replacedImageUrl = booking.paymentProof.imageUrl;
          booking.paymentProof.imageUrl = imageUrl;
          booking.paymentProof.reviewStatus = ReviewStatus.PENDING;
          booking.paymentProof.reviewedBy = null;
          booking.paymentProof.reviewedAt = null;
          await proofRepo.save(booking.paymentProof);
          // Ngày tải tính theo lần tải mới nhất; lấy giờ của DB giống giá trị mặc định của cột.
          await proofRepo
            .createQueryBuilder()
            .update()
            .set({ uploadedAt: () => 'CURRENT_TIMESTAMP' })
            .where('id = :id', { id: booking.paymentProof.id })
            .execute();
          return proofRepo.findOneByOrFail({ id: booking.paymentProof.id });
        }

        const proof = proofRepo.create({
          booking,
          imageUrl,
          reviewStatus: ReviewStatus.PENDING,
        });
        return proofRepo.save(proof);
      });
      // Chỉ xóa ảnh cũ sau khi giao dịch đã lưu xong, để lỗi giữa chừng không làm mất ảnh.
      if (replacedImageUrl) {
        await unlink(proofPath(replacedImageUrl)).catch(() => undefined);
      }
      return saved;
    } catch (err) {
      // Multer đã ghi file ra đĩa trước khi vào đây; bị từ chối thì dọn file mồ côi.
      await unlink(file.path).catch(() => undefined);
      throw err;
    }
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

      if (proof.booking) {
        // Khóa dòng đơn để duyệt/từ chối biên lai không chen ngang việc đổi trạng thái đơn.
        const lockedBooking = await manager
          .getRepository(Booking)
          .createQueryBuilder('booking')
          .setLock('pessimistic_write')
          .where('booking.id = :id', { id: proof.booking.id })
          .getOne();
        if (!lockedBooking) {
          throw new NotFoundException('Đơn đặt tour không tồn tại');
        }
        if (dto.reviewStatus === ReviewStatus.APPROVED) {
          // Duyệt biên lai = xác nhận đơn, nên áp cùng bảng chuyển trạng thái.
          assertTransition(lockedBooking.status, BookingStatus.CONFIRMED);
        } else if (lockedBooking.status !== BookingStatus.PENDING) {
          // Biên lai không hợp lệ chỉ có nghĩa khi đơn còn chờ duyệt (khách còn tải lại được).
          throw new BadRequestException(
            `Đơn đang ở trạng thái "${BOOKING_STATUS_LABEL[lockedBooking.status]}", chỉ đơn đang chờ duyệt mới đánh dấu biên lai không hợp lệ được`,
          );
        }
        proof.booking = lockedBooking;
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
