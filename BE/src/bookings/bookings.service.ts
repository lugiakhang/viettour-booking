import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Brackets, DataSource, In, Repository } from 'typeorm';
import { randomBytes } from 'node:crypto';
import { Booking, BookingStatus } from '../entities/booking.entity.js';
import { BookingDetail, PassengerType } from '../entities/booking-detail.entity.js';
import { PaymentProof, ReviewStatus } from '../entities/payment-proof.entity.js';
import { Review } from '../entities/review.entity.js';
import { TourSchedule } from '../entities/tour-schedule.entity.js';
import { TourStatus } from '../entities/tour.entity.js';
import { User, UserRole } from '../entities/user.entity.js';
import { CreateBookingDto } from './dto/create-booking.dto.js';
import { QueryBookingDto } from './dto/query-booking.dto.js';
import { UpdateBookingStatusDto } from './dto/update-booking-status.dto.js';
import { vnDayRange, vnToday } from '../common/vn-day-range.js';
import { ageAt } from '../common/age.js';
import { assertTransition } from './booking-status.js';

const PASSENGER_AGE_RULE: Record<PassengerType, { label: string; matches: (age: number) => boolean }> = {
  [PassengerType.ADULT]: { label: 'người lớn (từ 12 tuổi)', matches: (age) => age >= 12 },
  [PassengerType.CHILD]: { label: 'trẻ em (2 – 11 tuổi)', matches: (age) => age >= 2 && age <= 11 },
  [PassengerType.INFANT]: { label: 'em bé (dưới 2 tuổi)', matches: (age) => age < 2 },
};

@Injectable()
export class BookingsService {
  constructor(
    private readonly dataSource: DataSource,
    @InjectRepository(Booking)
    private readonly bookingRepository: Repository<Booking>,
  ) {}

  async create(userId: string, dto: CreateBookingDto) {
    return this.dataSource.transaction(async (manager) => {
      const schedule = await manager
        .getRepository(TourSchedule)
        .createQueryBuilder('schedule')
        .setLock('pessimistic_write')
        .innerJoinAndSelect('schedule.tour', 'tour')
        .where('schedule.id = :id', { id: dto.tourScheduleId })
        .getOne();

      if (!schedule) {
        throw new NotFoundException('Lịch khởi hành không tồn tại');
      }
      if (schedule.tour.status !== TourStatus.ACTIVE) {
        throw new BadRequestException('Tour hiện không hoạt động');
      }
      // departureDate là cột date (YYYY-MM-DD), so sánh chuỗi với "hôm nay" theo giờ VN.
      if (schedule.departureDate < vnToday()) {
        throw new BadRequestException('Lịch khởi hành đã qua');
      }

      const seatsNeeded = dto.details.filter(
        (d) => d.passengerType !== PassengerType.INFANT,
      ).length;

      if (seatsNeeded === 0) {
        throw new BadRequestException('Đơn đặt tour phải có ít nhất 1 người lớn hoặc trẻ em');
      }

      if (schedule.bookedSeats + seatsNeeded > schedule.maxSeats) {
        throw new BadRequestException(
          `Lịch khởi hành chỉ còn ${schedule.maxSeats - schedule.bookedSeats} chỗ trống`,
        );
      }

      // Giá tính theo loại khách, nên loại phải khớp tuổi tại ngày khởi hành.
      for (const d of dto.details) {
        if (!d.passengerDob) continue;
        const age = ageAt(d.passengerDob, schedule.departureDate);
        const rule = PASSENGER_AGE_RULE[d.passengerType];
        if (!rule.matches(age)) {
          throw new BadRequestException(
            `Hành khách "${d.passengerName}": ${age} tuổi tại ngày khởi hành, không đúng loại ${rule.label}`,
          );
        }
      }

      const unitPrice = Number(schedule.priceOverride ?? schedule.tour.price);
      const totalPrice = dto.details.reduce((sum, item) => {
        if (item.passengerType === PassengerType.ADULT) return sum + unitPrice;
        if (item.passengerType === PassengerType.CHILD) return sum + Math.round(unitPrice * 0.7);
        return sum;
      }, 0);

      const bookingCode = `BK${Date.now().toString(36).toUpperCase()}${randomBytes(2).toString('hex').toUpperCase()}`;

      const booking = manager.getRepository(Booking).create({
        user: { id: userId } as User,
        tourSchedule: schedule,
        bookingCode,
        totalPrice,
        status: BookingStatus.PENDING,
        note: dto.note,
        contactName: dto.contactName ?? null,
        contactPhone: dto.contactPhone ?? null,
        contactEmail: dto.contactEmail ?? null,
      });
      const savedBooking = await manager.getRepository(Booking).save(booking);

      const detailEntities = dto.details.map((d) =>
        manager.getRepository(BookingDetail).create({
          booking: savedBooking,
          passengerName: d.passengerName,
          passengerDob: d.passengerDob,
          passengerType: d.passengerType,
        }),
      );
      await manager.getRepository(BookingDetail).save(detailEntities);

      schedule.bookedSeats += seatsNeeded;
      await manager.getRepository(TourSchedule).save(schedule);

      return manager.getRepository(Booking).findOne({
        where: { id: savedBooking.id },
        relations: {
          tourSchedule: { tour: true },
          details: true,
        },
      });
    });
  }

  /** Gắn `hasReview` để giao diện ẩn nút "Viết đánh giá" ở đơn đã đánh giá. */
  private async withReviewFlag(bookings: Booking[]) {
    if (bookings.length === 0) return [];
    const reviews = await this.dataSource.getRepository(Review).find({
      where: { booking: { id: In(bookings.map((b) => b.id)) } },
      relations: { booking: true },
    });
    const reviewed = new Set(reviews.map((r) => r.booking.id));
    return bookings.map((b) => Object.assign(b, { hasReview: reviewed.has(b.id) }));
  }

  async findMyBookings(userId: string) {
    const bookings = await this.bookingRepository.find({
      where: { user: { id: userId } },
      relations: {
        tourSchedule: { tour: true },
        details: true,
        paymentProof: true,
      },
      order: { createdAt: 'DESC' },
    });
    return this.withReviewFlag(bookings);
  }

  async findAll(query: QueryBookingDto) {
    const page = query.page ?? 1;
    const limit = query.limit ?? 10;
    const qb = this.bookingRepository
      .createQueryBuilder('booking')
      .leftJoinAndSelect('booking.user', 'user')
      .leftJoinAndSelect('booking.tourSchedule', 'schedule')
      .leftJoinAndSelect('schedule.tour', 'tour')
      .leftJoinAndSelect('booking.details', 'details')
      .leftJoinAndSelect('booking.paymentProof', 'paymentProof');

    if (query.status) {
      qb.andWhere('booking.status = :status', { status: query.status });
    }
    if (query.tourId) {
      qb.andWhere('tour.id = :tourId', { tourId: query.tourId });
    }
    const range = vnDayRange(query.from, query.to);
    if (range.from && range.to && range.from > range.to) {
      throw new BadRequestException('Ngày bắt đầu phải trước hoặc bằng ngày kết thúc');
    }
    if (range.from) {
      qb.andWhere('booking.createdAt >= :from', { from: range.from });
    }
    if (range.to) {
      qb.andWhere('booking.createdAt <= :to', { to: range.to });
    }
    const search = query.search?.trim();
    if (search) {
      qb.andWhere(
        new Brackets((w) => {
          w.where('booking.bookingCode ILIKE :search')
            .orWhere('user.fullName ILIKE :search')
            .orWhere('booking.contactName ILIKE :search')
            .orWhere('tour.name ILIKE :search');
        }),
        { search: `%${search.replace(/[\\%_]/g, String.raw`\$&`)}%` },
      );
    }

    // skip/take (không phải offset/limit) để TypeORM phân trang theo đơn, không bị cắt mất hành khách.
    const [items, total] = await qb
      .orderBy('booking.createdAt', 'DESC')
      .addOrderBy('booking.id', 'DESC')
      .skip((page - 1) * limit)
      .take(limit)
      .getManyAndCount();
    return { items, meta: { total, page, limit, totalPages: Math.ceil(total / limit) } };
  }

  async findOne(id: string, user: { id: string; role: UserRole }) {
    const booking = await this.bookingRepository.findOne({
      where: { id },
      relations: {
        user: true,
        tourSchedule: { tour: true },
        details: true,
        paymentProof: true,
      },
    });
    if (!booking) {
      throw new NotFoundException('Đơn đặt tour không tồn tại');
    }
    if (user.role === UserRole.CUSTOMER && booking.user.id !== user.id) {
      throw new ForbiddenException('Bạn không có quyền xem đơn đặt tour này');
    }
    const [withFlag] = await this.withReviewFlag([booking]);
    return withFlag;
  }

  /**
   * Đổi trạng thái đơn trong một giao dịch. Dòng đơn được khóa (`pessimistic_write`) TRƯỚC khi
   * đọc trạng thái nên hai request song song xếp hàng: request sau thấy trạng thái mới và bị
   * từ chối theo bảng chuyển trạng thái, nhờ đó chỗ chỉ được hoàn/giữ đúng một lần.
   * `ownerId` (khách tự hủy) chỉ cho phép đổi đơn của chính mình.
   * `reviewerId` (nhân viên duyệt): duyệt đơn có biên lai đang chờ kiểm tra thì biên lai cũng được
   * đánh dấu hợp lệ, để trạng thái biên lai không lệch với trạng thái đơn.
   */
  async updateStatus(id: string, dto: UpdateBookingStatusDto, ownerId?: string, reviewerId?: string) {
    return this.dataSource.transaction(async (manager) => {
      const bookingRepo = manager.getRepository(Booking);
      // Khóa FOR UPDATE không đi kèm outer join, nên đọc riêng dòng đơn rồi mới lấy quan hệ.
      const locked = await bookingRepo
        .createQueryBuilder('booking')
        .setLock('pessimistic_write')
        .where('booking.id = :id', { id })
        .getOne();
      if (!locked) {
        throw new NotFoundException('Đơn đặt tour không tồn tại');
      }
      const booking = await bookingRepo.findOne({
        where: { id },
        relations: { user: true, tourSchedule: true, details: true, paymentProof: true },
      });
      if (!booking) {
        throw new NotFoundException('Đơn đặt tour không tồn tại');
      }
      if (ownerId !== undefined && booking.user.id !== ownerId) {
        throw new ForbiddenException('Bạn không có quyền hủy đơn đặt tour này');
      }
      if (ownerId !== undefined && booking.status !== BookingStatus.PENDING) {
        throw new BadRequestException('Chỉ có thể hủy đơn đang chờ xác nhận');
      }

      assertTransition(booking.status, dto.status);

      const releaseStatuses = new Set([BookingStatus.REJECTED, BookingStatus.CANCELLED]);
      if (releaseStatuses.has(dto.status)) {
        // Từ pending/confirmed (đang giữ chỗ) sang rejected/cancelled: hoàn chỗ đúng một lần.
        const seatsToRelease = booking.details.filter(
          (d) => d.passengerType !== PassengerType.INFANT,
        ).length;
        const schedule = await manager.getRepository(TourSchedule).findOne({
          where: { id: booking.tourSchedule.id },
          lock: { mode: 'pessimistic_write' },
        });
        if (schedule) {
          schedule.bookedSeats = Math.max(0, schedule.bookedSeats - seatsToRelease);
          await manager.getRepository(TourSchedule).save(schedule);
        }
      }

      if (
        dto.status === BookingStatus.CONFIRMED &&
        booking.paymentProof?.reviewStatus === ReviewStatus.PENDING
      ) {
        await manager.getRepository(PaymentProof).update(booking.paymentProof.id, {
          reviewStatus: ReviewStatus.APPROVED,
          reviewedBy: reviewerId ? ({ id: reviewerId } as User) : null,
          reviewedAt: new Date(),
        });
      }

      booking.status = dto.status;
      await bookingRepo.save(booking);
      return bookingRepo.findOne({
        where: { id },
        relations: { tourSchedule: { tour: true }, details: true },
      });
    });
  }

  async cancelMyBooking(userId: string, bookingId: string) {
    return this.updateStatus(bookingId, { status: BookingStatus.CANCELLED }, userId);
  }
}
