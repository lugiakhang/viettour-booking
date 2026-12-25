import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, EntityManager, Repository } from 'typeorm';
import { Category } from '../entities/category.entity.js';
import { Tour, TourStatus } from '../entities/tour.entity.js';
import { TourImage } from '../entities/tour-image.entity.js';
import { TourSchedule } from '../entities/tour-schedule.entity.js';
import { CreateTourDto } from './dto/create-tour.dto.js';
import { UpdateTourDto } from './dto/update-tour.dto.js';
import { QueryTourDto } from './dto/query-tour.dto.js';
import { CreateTourImageDto } from './dto/create-tour-image.dto.js';
import { CreateTourScheduleDto } from './dto/create-tour-schedule.dto.js';
import { UpdateTourScheduleDto } from './dto/update-tour-schedule.dto.js';
import { vnToday } from '../common/vn-day-range.js';

const PAST_DATE_MESSAGE = 'Ngày khởi hành không được ở quá khứ (phải từ hôm nay trở đi)';
const SEATS_MESSAGE = 'Số chỗ đã đặt không được vượt quá số chỗ tối đa';
const HAS_BOOKINGS_MESSAGE = 'Không thể xóa lịch khởi hành đã có đơn đặt';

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
    private readonly dataSource: DataSource,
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
    if (query.departureFrom) {
      // Lịch đã qua không đặt được nên mốc lọc không sớm hơn hôm nay.
      const today = vnToday();
      const departureFrom = query.departureFrom > today ? query.departureFrom : today;
      qb.andWhere(
        `EXISTS (SELECT 1 FROM tour_schedules s WHERE s."tourId" = tour.id
           AND s."departureDate" >= :departureFrom AND s."bookedSeats" < s."maxSeats")`,
        { departureFrom },
      );
    }

    qb.orderBy('tour.createdAt', 'DESC')
      .skip((page - 1) * limit)
      .take(limit);

    const [items, total] = await qb.getManyAndCount();
    const itemsWithStats = await this.attachListStats(items);
    return {
      items: itemsWithStats,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  /** Gắn điểm đánh giá trung bình, số đánh giá và số lịch khởi hành cho mỗi tour (2 truy vấn gom, không N+1). */
  private async attachListStats(tours: Tour[]) {
    if (tours.length === 0) return [];
    const tourIds = tours.map((tour) => tour.id);
    const [ratingRows, scheduleRows] = await Promise.all([
      this.tourRepository
        .createQueryBuilder('tour')
        .leftJoin('tour.reviews', 'review')
        .select('tour.id', 'tourId')
        .addSelect('COALESCE(AVG(review.rating), 0)', 'avgRating')
        .addSelect('COUNT(review.id)', 'reviewCount')
        .where('tour.id IN (:...tourIds)', { tourIds })
        .groupBy('tour.id')
        .getRawMany<{ tourId: string; avgRating: string; reviewCount: string }>(),
      this.tourScheduleRepository
        .createQueryBuilder('schedule')
        .select('schedule."tourId"', 'tourId')
        .addSelect('COUNT(schedule.id)', 'scheduleCount')
        .where('schedule."tourId" IN (:...tourIds)', { tourIds })
        .groupBy('schedule."tourId"')
        .getRawMany<{ tourId: string; scheduleCount: string }>(),
    ]);

    const ratingMap = new Map(
      ratingRows.map((row) => [
        row.tourId,
        { avgRating: Number(row.avgRating), reviewCount: Number(row.reviewCount) },
      ]),
    );
    const scheduleCountMap = new Map(
      scheduleRows.map((row) => [row.tourId, Number(row.scheduleCount)]),
    );

    return tours.map((tour) =>
      Object.assign(tour, {
        avgRating: ratingMap.get(tour.id)?.avgRating ?? 0,
        reviewCount: ratingMap.get(tour.id)?.reviewCount ?? 0,
        scheduleCount: scheduleCountMap.get(tour.id) ?? 0,
      }),
    );
  }

  async findOne(id: string) {
    // Endpoint công khai: chỉ lấy các field công khai của người đánh giá (id, tên, avatar) ở mức
    // truy vấn — không load email/SĐT/vai trò... của họ ra khỏi DB, nên không thể lọt vào response.
    const tour = await this.tourRepository
      .createQueryBuilder('tour')
      .leftJoinAndSelect('tour.category', 'category')
      .leftJoinAndSelect('tour.images', 'image')
      .leftJoinAndSelect('tour.schedules', 'schedule')
      .leftJoinAndSelect('tour.reviews', 'review')
      .leftJoin('review.user', 'reviewer')
      .addSelect(['reviewer.id', 'reviewer.fullName', 'reviewer.avatarUrl'])
      .where('tour.id = :id', { id })
      .orderBy('schedule.departureDate', 'ASC')
      .addOrderBy('review.createdAt', 'DESC')
      .getOne();
    if (!tour) {
      throw new NotFoundException('Tour không tồn tại');
    }
    return tour;
  }

  /**
   * Tạo tour (kèm lịch khởi hành nếu body có `schedules`) trong MỘT giao dịch: lỗi ở bất kỳ
   * bước nào thì không còn tour dở dang trong DB, bấm Lưu lại không sinh tour trùng.
   */
  async create(dto: CreateTourDto) {
    return this.dataSource.transaction(async (manager) => {
      const category = await manager.findOne(Category, { where: { id: dto.categoryId } });
      if (!category) {
        throw new NotFoundException('Danh mục không tồn tại');
      }

      const tour = await manager.save(
        manager.create(Tour, {
          name: dto.name,
          description: dto.description,
          price: dto.price,
          thumbnailUrl: dto.thumbnailUrl,
          subtitle: dto.subtitle,
          durationLabel: dto.durationLabel,
          itinerary: dto.itinerary,
          status: dto.status,
          category,
        }),
      );

      for (const input of dto.schedules ?? []) {
        await this.insertSchedule(manager, tour, input);
      }
      return tour;
    });
  }

  /**
   * Sửa tour, và (nếu có) thêm/sửa lịch qua `schedules`, xóa lịch qua `removedScheduleIds` —
   * tất cả trong MỘT giao dịch: lỗi ở lịch thì thông tin tour cũng không bị lưu một nửa.
   */
  async update(id: string, dto: UpdateTourDto) {
    return this.dataSource.transaction(async (manager) => {
      const tour = await manager.findOne(Tour, {
        where: { id },
        relations: { category: true },
      });
      if (!tour) {
        throw new NotFoundException('Tour không tồn tại');
      }

      if (dto.categoryId) {
        const category = await manager.findOne(Category, { where: { id: dto.categoryId } });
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
      if (dto.itinerary !== undefined) tour.itinerary = dto.itinerary;
      if (dto.status !== undefined) tour.status = dto.status;

      const saved = await manager.save(tour);

      const removedIds = new Set(dto.removedScheduleIds ?? []);
      for (const scheduleId of removedIds) {
        await this.deleteSchedule(manager, id, scheduleId);
      }
      for (const input of dto.schedules ?? []) {
        if (input.id) {
          if (removedIds.has(input.id)) continue;
          await this.applyScheduleUpdate(manager, id, input.id, {
            departureDate: input.departureDate,
            maxSeats: input.maxSeats,
            priceOverride: input.priceOverride ?? null,
          });
        } else {
          await this.insertSchedule(manager, saved, input);
        }
      }
      return saved;
    });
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
    const today = vnToday();
    return this.tourScheduleRepository
      .createQueryBuilder('schedule')
      .leftJoinAndSelect('schedule.tour', 'tour')
      .leftJoinAndSelect('tour.category', 'category')
      .where('schedule.departureDate >= :today', { today })
      .andWhere('tour.status = :status', { status: TourStatus.ACTIVE })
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
    return this.dataSource.transaction(async (manager) => {
      const tour = await manager.findOne(Tour, { where: { id: tourId } });
      if (!tour) {
        throw new NotFoundException('Tour không tồn tại');
      }
      return this.insertSchedule(manager, tour, dto);
    });
  }

  async updateSchedule(tourId: string, scheduleId: string, dto: UpdateTourScheduleDto) {
    return this.dataSource.transaction((manager) =>
      this.applyScheduleUpdate(manager, tourId, scheduleId, dto),
    );
  }

  async removeSchedule(tourId: string, scheduleId: string) {
    await this.dataSource.transaction((manager) => this.deleteSchedule(manager, tourId, scheduleId));
    return { message: 'Đã xóa lịch khởi hành' };
  }

  /** `YYYY-MM-DD` hợp lệ (ngày có thật) từ chuỗi ngày hoặc ISO date-time người dùng gửi. */
  private normalizeDay(value: string): string {
    const day = value.slice(0, 10);
    const parsed = new Date(`${day}T00:00:00.000Z`);
    if (
      !/^\d{4}-\d{2}-\d{2}$/.test(day) ||
      Number.isNaN(parsed.getTime()) ||
      parsed.toISOString().slice(0, 10) !== day
    ) {
      throw new BadRequestException('Ngày khởi hành không hợp lệ, định dạng YYYY-MM-DD');
    }
    return day;
  }

  private assertNotPast(day: string) {
    if (day < vnToday()) {
      throw new BadRequestException(PAST_DATE_MESSAGE);
    }
  }

  private async insertSchedule(
    manager: EntityManager,
    tour: Tour,
    input: { departureDate: string; maxSeats: number; bookedSeats?: number; priceOverride?: number | null },
  ) {
    const day = this.normalizeDay(input.departureDate);
    this.assertNotPast(day);

    const bookedSeats = input.bookedSeats ?? 0;
    if (bookedSeats > input.maxSeats) {
      throw new BadRequestException(SEATS_MESSAGE);
    }

    return manager.save(
      manager.create(TourSchedule, {
        tour,
        departureDate: day,
        maxSeats: input.maxSeats,
        bookedSeats,
        priceOverride: input.priceOverride ?? null,
      }),
    );
  }

  private async applyScheduleUpdate(
    manager: EntityManager,
    tourId: string,
    scheduleId: string,
    dto: UpdateTourScheduleDto,
  ) {
    // Khóa dòng lịch để số chỗ đã đặt đọc ra là số mới nhất, không bị đơn đặt chen vào giữa chừng.
    const schedule = await manager.findOne(TourSchedule, {
      where: { id: scheduleId, tour: { id: tourId } },
      lock: { mode: 'pessimistic_write' },
    });
    if (!schedule) {
      throw new NotFoundException('Lịch khởi hành không tồn tại');
    }

    const nextMaxSeats = dto.maxSeats ?? schedule.maxSeats;
    const nextBookedSeats = dto.bookedSeats ?? schedule.bookedSeats;
    if (nextBookedSeats > nextMaxSeats) {
      throw new BadRequestException(SEATS_MESSAGE);
    }

    if (dto.departureDate !== undefined) {
      const day = this.normalizeDay(dto.departureDate);
      // Giữ nguyên ngày thì không kiểm tra: vẫn sửa được số chỗ/giá của lịch đã qua.
      if (day !== schedule.departureDate) {
        this.assertNotPast(day);
        schedule.departureDate = day;
      }
    }
    if (dto.maxSeats !== undefined) schedule.maxSeats = dto.maxSeats;
    if (dto.bookedSeats !== undefined) schedule.bookedSeats = dto.bookedSeats;
    if (dto.priceOverride !== undefined) schedule.priceOverride = dto.priceOverride;

    return manager.save(schedule);
  }

  private async deleteSchedule(manager: EntityManager, tourId: string, scheduleId: string) {
    const schedule = await manager.findOne(TourSchedule, {
      where: { id: scheduleId, tour: { id: tourId } },
      lock: { mode: 'pessimistic_write' },
    });
    if (!schedule) {
      throw new NotFoundException('Lịch khởi hành không tồn tại');
    }

    const bookingCount = await manager
      .getRepository(TourSchedule)
      .createQueryBuilder('schedule')
      .innerJoin('schedule.bookings', 'booking')
      .where('schedule.id = :scheduleId', { scheduleId })
      .getCount();

    if (bookingCount > 0 || schedule.bookedSeats > 0) {
      throw new BadRequestException(HAS_BOOKINGS_MESSAGE);
    }

    await manager.remove(schedule);
  }
}
