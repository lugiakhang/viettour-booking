import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Category } from '../entities/category.entity.js';
import { Tour } from '../entities/tour.entity.js';
import { TourImage } from '../entities/tour-image.entity.js';
import { TourSchedule } from '../entities/tour-schedule.entity.js';
import { CreateTourDto } from './dto/create-tour.dto.js';
import { UpdateTourDto } from './dto/update-tour.dto.js';
import { QueryTourDto } from './dto/query-tour.dto.js';
import { CreateTourImageDto } from './dto/create-tour-image.dto.js';
import { CreateTourScheduleDto } from './dto/create-tour-schedule.dto.js';
import { UpdateTourScheduleDto } from './dto/update-tour-schedule.dto.js';

@Injectable()
export class ToursService {
  constructor(
    @InjectRepository(Tour)
    private readonly tourRepository: Repository<Tour>,
    @InjectRepository(Category)
    private readonly categoryRepository: Repository<Category>,
    @InjectRepository(TourImage)
    private readonly tourImageRepository: Repository<TourImage>,
    @InjectRepository(TourSchedule)
    private readonly tourScheduleRepository: Repository<TourSchedule>,
  ) {}

  async findAll(query: QueryTourDto) {
    const page = query.page ?? 1;
    const limit = query.limit ?? 12;

    const qb = this.tourRepository
      .createQueryBuilder('tour')
      .leftJoinAndSelect('tour.category', 'category');

    if (query.categoryId) {
      qb.andWhere('category.id = :categoryId', { categoryId: query.categoryId });
    }
    if (query.region) {
      qb.andWhere('category.region = :region', { region: query.region });
    }
    if (query.status) {
      qb.andWhere('tour.status = :status', { status: query.status });
    }
    if (query.search?.trim()) {
      qb.andWhere('tour.name ILIKE :search', { search: `%${query.search.trim()}%` });
    }

    qb.orderBy('tour.createdAt', 'DESC')
      .skip((page - 1) * limit)
      .take(limit);

    const [items, total] = await qb.getManyAndCount();
    const itemsWithRating = await this.attachRatingStats(items);
    return {
      items: itemsWithRating,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  private async attachRatingStats(tours: Tour[]) {
    if (tours.length === 0) return tours;
    const tourIds = tours.map((tour) => tour.id);
    const stats = await this.tourRepository
      .createQueryBuilder('tour')
      .leftJoin('tour.reviews', 'review')
      .select('tour.id', 'tourId')
      .addSelect('COALESCE(AVG(review.rating), 0)', 'avgRating')
      .addSelect('COUNT(review.id)', 'reviewCount')
      .where('tour.id IN (:...tourIds)', { tourIds })
      .groupBy('tour.id')
      .getRawMany<{ tourId: string; avgRating: string; reviewCount: string }>();

    const statsMap = new Map(
      stats.map((row) => [
        row.tourId,
        { avgRating: Number(row.avgRating), reviewCount: Number(row.reviewCount) },
      ]),
    );

    return tours.map((tour) => ({
      ...tour,
      avgRating: statsMap.get(tour.id)?.avgRating ?? 0,
      reviewCount: statsMap.get(tour.id)?.reviewCount ?? 0,
    }));
  }

  async findOne(id: string) {
    const tour = await this.tourRepository.findOne({
      where: { id },
      relations: {
        category: true,
        images: true,
        schedules: true,
        reviews: { user: true },
      },
      order: {
        schedules: { departureDate: 'ASC' },
      },
    });
    if (!tour) {
      throw new NotFoundException('Tour không tồn tại');
    }
    return tour;
  }

  async create(dto: CreateTourDto) {
    const category = await this.categoryRepository.findOne({ where: { id: dto.categoryId } });
    if (!category) {
      throw new NotFoundException('Danh mục không tồn tại');
    }

    const tour = this.tourRepository.create({
      name: dto.name,
      description: dto.description,
      price: dto.price,
      thumbnailUrl: dto.thumbnailUrl,
      subtitle: dto.subtitle,
      durationLabel: dto.durationLabel,
      status: dto.status,
      category,
    });
    return this.tourRepository.save(tour);
  }

  async update(id: string, dto: UpdateTourDto) {
    const tour = await this.tourRepository.findOne({
      where: { id },
      relations: { category: true },
    });
    if (!tour) {
      throw new NotFoundException('Tour không tồn tại');
    }

    if (dto.categoryId) {
      const category = await this.categoryRepository.findOne({ where: { id: dto.categoryId } });
      if (!category) {
        throw new NotFoundException('Danh mục không tồn tại');
      }
      tour.category = category;
    }

    if (dto.name !== undefined) tour.name = dto.name;
    if (dto.description !== undefined) tour.description = dto.description;
    if (dto.price !== undefined) tour.price = dto.price;
    if (dto.thumbnailUrl !== undefined) tour.thumbnailUrl = dto.thumbnailUrl;
    if (dto.subtitle !== undefined) tour.subtitle = dto.subtitle;
    if (dto.durationLabel !== undefined) tour.durationLabel = dto.durationLabel;
    if (dto.status !== undefined) tour.status = dto.status;

    return this.tourRepository.save(tour);
  }

  async remove(id: string) {
    const tour = await this.tourRepository.findOne({ where: { id } });
    if (!tour) {
      throw new NotFoundException('Tour không tồn tại');
    }

    const bookingCount = await this.tourScheduleRepository
      .createQueryBuilder('schedule')
      .innerJoin('schedule.bookings', 'booking')
      .where('schedule.tourId = :tourId', { tourId: id })
      .getCount();

    if (bookingCount > 0) {
      throw new BadRequestException('Không thể xóa tour đã có đơn đặt');
    }

    await this.tourImageRepository.delete({ tour: { id } });
    await this.tourScheduleRepository.delete({ tour: { id } });
    await this.tourRepository.remove(tour);
    return { message: 'Đã xóa tour' };
  }

  async addImage(tourId: string, dto: CreateTourImageDto) {
    const tour = await this.tourRepository.findOne({ where: { id: tourId } });
    if (!tour) {
      throw new NotFoundException('Tour không tồn tại');
    }
    const image = this.tourImageRepository.create({
      tour,
      imageUrl: dto.imageUrl,
    });
    return this.tourImageRepository.save(image);
  }

  async removeImage(tourId: string, imageId: string) {
    const image = await this.tourImageRepository.findOne({
      where: { id: imageId, tour: { id: tourId } },
    });
    if (!image) {
      throw new NotFoundException('Ảnh tour không tồn tại');
    }
    await this.tourImageRepository.remove(image);
    return { message: 'Đã xóa ảnh tour' };
  }

  async findUpcomingSchedules(limit = 6) {
    const today = new Date().toISOString().slice(0, 10);
    return this.tourScheduleRepository
      .createQueryBuilder('schedule')
      .leftJoinAndSelect('schedule.tour', 'tour')
      .leftJoinAndSelect('tour.category', 'category')
      .where('schedule.departureDate >= :today', { today })
      .andWhere('schedule.bookedSeats < schedule.maxSeats')
      .orderBy('schedule.departureDate', 'ASC')
      .take(limit)
      .getMany();
  }

  async findSchedules(tourId: string) {
    const tour = await this.tourRepository.findOne({ where: { id: tourId } });
    if (!tour) {
      throw new NotFoundException('Tour không tồn tại');
    }
    return this.tourScheduleRepository.find({
      where: { tour: { id: tourId } },
      order: { departureDate: 'ASC' },
    });
  }

  async createSchedule(tourId: string, dto: CreateTourScheduleDto) {
    const tour = await this.tourRepository.findOne({ where: { id: tourId } });
    if (!tour) {
      throw new NotFoundException('Tour không tồn tại');
    }

    const bookedSeats = dto.bookedSeats ?? 0;
    if (bookedSeats > dto.maxSeats) {
      throw new BadRequestException('Số chỗ đã đặt không được vượt quá số chỗ tối đa');
    }

    const schedule = this.tourScheduleRepository.create({
      tour,
      departureDate: dto.departureDate,
      maxSeats: dto.maxSeats,
      bookedSeats,
      priceOverride: dto.priceOverride ?? null,
    });
    return this.tourScheduleRepository.save(schedule);
  }

  async updateSchedule(tourId: string, scheduleId: string, dto: UpdateTourScheduleDto) {
    const schedule = await this.tourScheduleRepository.findOne({
      where: { id: scheduleId, tour: { id: tourId } },
    });
    if (!schedule) {
      throw new NotFoundException('Lịch khởi hành không tồn tại');
    }

    const nextMaxSeats = dto.maxSeats ?? schedule.maxSeats;
    const nextBookedSeats = dto.bookedSeats ?? schedule.bookedSeats;
    if (nextBookedSeats > nextMaxSeats) {
      throw new BadRequestException('Số chỗ đã đặt không được vượt quá số chỗ tối đa');
    }

    if (dto.departureDate !== undefined) schedule.departureDate = dto.departureDate;
    if (dto.maxSeats !== undefined) schedule.maxSeats = dto.maxSeats;
    if (dto.bookedSeats !== undefined) schedule.bookedSeats = dto.bookedSeats;
    if (dto.priceOverride !== undefined) schedule.priceOverride = dto.priceOverride;

    return this.tourScheduleRepository.save(schedule);
  }

  async removeSchedule(tourId: string, scheduleId: string) {
    const schedule = await this.tourScheduleRepository.findOne({
      where: { id: scheduleId, tour: { id: tourId } },
    });
    if (!schedule) {
      throw new NotFoundException('Lịch khởi hành không tồn tại');
    }

    const bookingCount = await this.tourScheduleRepository
      .createQueryBuilder('schedule')
      .innerJoin('schedule.bookings', 'booking')
      .where('schedule.id = :scheduleId', { scheduleId })
      .getCount();

    if (bookingCount > 0 || schedule.bookedSeats > 0) {
      throw new BadRequestException('Không thể xóa lịch khởi hành đã có đơn đặt');
    }

    await this.tourScheduleRepository.remove(schedule);
    return { message: 'Đã xóa lịch khởi hành' };
  }
}
