import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Booking, BookingStatus } from '../entities/booking.entity.js';
import { Review } from '../entities/review.entity.js';
import { User, UserRole } from '../entities/user.entity.js';
import { CreateReviewDto } from './dto/create-review.dto.js';

@Injectable()
export class ReviewsService {
  constructor(
    @InjectRepository(Review)
    private readonly reviewRepository: Repository<Review>,
    @InjectRepository(Booking)
    private readonly bookingRepository: Repository<Booking>,
  ) {}

  async create(userId: string, dto: CreateReviewDto) {
    const booking = await this.bookingRepository.findOne({
      where: { id: dto.bookingId },
      relations: {
        user: true,
        tourSchedule: { tour: true },
      },
    });
    if (!booking) {
      throw new NotFoundException('Đơn đặt tour không tồn tại');
    }
    if (booking.user.id !== userId) {
      throw new ForbiddenException('Bạn chỉ được đánh giá đơn đặt tour của chính mình');
    }
    if (booking.status !== BookingStatus.COMPLETED) {
      throw new BadRequestException('Chỉ được đánh giá tour sau khi đơn đã hoàn thành');
    }

    const existing = await this.reviewRepository.findOne({
      where: { booking: { id: booking.id } },
    });
    if (existing) {
      throw new ConflictException('Bạn đã đánh giá đơn đặt tour này rồi');
    }

    const review = this.reviewRepository.create({
      tour: booking.tourSchedule.tour,
      user: { id: userId } as User,
      booking,
      rating: dto.rating,
      comment: dto.comment,
      images: dto.images ?? [],
    });
    return this.reviewRepository.save(review);
  }

  findByTour(tourId: string) {
    return this.reviewRepository
      .createQueryBuilder('review')
      .leftJoin('review.user', 'user')
      .addSelect(['user.id', 'user.fullName', 'user.avatarUrl'])
      .where('review.tourId = :tourId', { tourId })
      .orderBy('review.createdAt', 'DESC')
      .getMany();
  }

  findRecent(limit = 6) {
    return this.reviewRepository
      .createQueryBuilder('review')
      .leftJoin('review.user', 'user')
      .addSelect(['user.id', 'user.fullName', 'user.avatarUrl'])
      .leftJoinAndSelect('review.tour', 'tour')
      .where('review.comment IS NOT NULL')
      .orderBy('review.createdAt', 'DESC')
      .take(limit)
      .getMany();
  }

  async remove(id: string, currentUser: { id: string; role: UserRole }) {
    const review = await this.reviewRepository.findOne({
      where: { id },
      relations: { user: true },
    });
    if (!review) {
      throw new NotFoundException('Đánh giá không tồn tại');
    }
    if (currentUser.role !== UserRole.ADMIN && review.user.id !== currentUser.id) {
      throw new ForbiddenException('Bạn không có quyền xóa đánh giá này');
    }

    await this.reviewRepository.remove(review);
    return { message: 'Đã xóa đánh giá' };
  }
}
