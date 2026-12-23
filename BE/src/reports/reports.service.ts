import { BadRequestException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Booking, BookingStatus } from '../entities/booking.entity.js';
import { RevenueQueryDto } from './dto/revenue-query.dto.js';
import { vnDayRange } from '../common/vn-day-range.js';

type BookingQb = ReturnType<Repository<Booking>['createQueryBuilder']>;

/**
 * `createdAt` là cột `timestamp` KHÔNG múi giờ và được Postgres ghi bằng `now()` theo múi giờ phiên
 * (`TimeZone` của DB), không phụ thuộc múi giờ của tiến trình Node. Vì vậy mọi phép so sánh/gom ngày
 * phải đưa giá trị đó về thời điểm tuyệt đối bằng chính múi giờ phiên đó rồi mới quy sang giờ VN.
 * Làm hết trong SQL thì kết quả giống nhau dù BE chạy `TZ=UTC` (Docker) hay `TZ=Asia/Ho_Chi_Minh`.
 */
const CREATED_AT_INSTANT = `("booking"."createdAt" AT TIME ZONE current_setting('TimeZone'))`;
// Việt Nam là UTC+7 quanh năm, không có giờ mùa hè.
const VN_DAY_KEY_SQL = `TO_CHAR((${CREATED_AT_INSTANT} AT TIME ZONE 'UTC') + INTERVAL '7 hours', 'YYYY-MM-DD')`;

const REVENUE_STATUSES = [BookingStatus.CONFIRMED, BookingStatus.COMPLETED];

const STATUS_LABEL_VI: Record<string, string> = {
  pending: 'Chờ duyệt',
  confirmed: 'Đã xác nhận',
  rejected: 'Từ chối',
  cancelled: 'Đã hủy',
  completed: 'Hoàn thành',
};

@Injectable()
export class ReportsService {
  constructor(
    @InjectRepository(Booking)
    private readonly bookingRepository: Repository<Booking>,
  ) {}

  /** Một hàm áp dụng khoảng ngày duy nhất cho mọi báo cáo (gồm cả hai đầu mút, theo ngày giờ VN). */
  private applyDateRange(qb: BookingQb, query: RevenueQueryDto) {
    const { from, to } = vnDayRange(query.from, query.to);
    if (from && to && from.getTime() > to.getTime()) {
      throw new BadRequestException('Từ ngày không được lớn hơn đến ngày');
    }
    if (from) {
      qb.andWhere(`${CREATED_AT_INSTANT} >= CAST(:rangeFrom AS timestamptz)`, {
        rangeFrom: from.toISOString(),
      });
    }
    if (to) {
      qb.andWhere(`${CREATED_AT_INSTANT} <= CAST(:rangeTo AS timestamptz)`, {
        rangeTo: to.toISOString(),
      });
    }
    return qb;
  }

  async getRevenue(query: RevenueQueryDto) {
    const qb = this.bookingRepository
      .createQueryBuilder('booking')
      .select('COALESCE(SUM(booking.totalPrice), 0)', 'totalRevenue')
      .addSelect('COUNT(booking.id)', 'totalBookings')
      .where('booking.status IN (:...statuses)', { statuses: REVENUE_STATUSES });
    this.applyDateRange(qb, query);

    const raw = await qb.getRawOne<{ totalRevenue: string; totalBookings: string }>();
    return {
      totalRevenue: Number(raw?.totalRevenue ?? 0),
      totalBookings: Number(raw?.totalBookings ?? 0),
      from: query.from ?? null,
      to: query.to ?? null,
    };
  }

  async getTopTours(query: RevenueQueryDto = {}) {
    const qb = this.bookingRepository
      .createQueryBuilder('booking')
      .innerJoin('booking.tourSchedule', 'schedule')
      .innerJoin('schedule.tour', 'tour')
      .select('tour.id', 'tourId')
      .addSelect('tour.name', 'tourName')
      .addSelect('tour.thumbnailUrl', 'thumbnailUrl')
      .addSelect('COUNT(booking.id)', 'bookingCount')
      .addSelect('COALESCE(SUM(booking.totalPrice), 0)', 'revenue')
      .where('booking.status IN (:...statuses)', { statuses: REVENUE_STATUSES });
    this.applyDateRange(qb, query);
    const rows = await qb
      .groupBy('tour.id')
      .addGroupBy('tour.name')
      .addGroupBy('tour.thumbnailUrl')
      // Hòa số đơn thì tour có doanh thu cao hơn đứng trước (thứ tự ổn định).
      .orderBy('"bookingCount"', 'DESC')
      .addOrderBy('"revenue"', 'DESC')
      .addOrderBy('tour.name', 'ASC')
      .limit(10)
      .getRawMany<{
        tourId: string;
        tourName: string;
        thumbnailUrl: string | null;
        bookingCount: string;
        revenue: string;
      }>();

    return rows.map((row) => ({
      tourId: row.tourId,
      tourName: row.tourName,
      thumbnailUrl: row.thumbnailUrl,
      bookingCount: Number(row.bookingCount),
      revenue: Number(row.revenue),
    }));
  }

  /** Không truyền khoảng ngày thì đếm toàn thời gian (dùng cho thẻ "đơn chờ duyệt", tỷ lệ hủy). */
  async getBookingsByStatus(query: RevenueQueryDto = {}) {
    const qb = this.bookingRepository
      .createQueryBuilder('booking')
      .select('booking.status', 'status')
      .addSelect('COUNT(booking.id)', 'count');
    this.applyDateRange(qb, query);
    const rows = await qb
      .groupBy('booking.status')
      .getRawMany<{ status: BookingStatus; count: string }>();

    return rows.map((row) => ({
      status: row.status,
      count: Number(row.count),
    }));
  }

  async getRevenueByDay(query: RevenueQueryDto) {
    const qb = this.bookingRepository
      .createQueryBuilder('booking')
      .select(VN_DAY_KEY_SQL, 'day')
      .addSelect('COALESCE(SUM(booking.totalPrice), 0)', 'revenue')
      .where('booking.status IN (:...statuses)', { statuses: REVENUE_STATUSES });
    this.applyDateRange(qb, query);
    const rows = await qb
      .groupBy(VN_DAY_KEY_SQL)
      .orderBy('day', 'ASC')
      .getRawMany<{ day: string; revenue: string }>();

    return rows.map((row) => ({ day: row.day, revenue: Number(row.revenue) }));
  }

  async getRevenueByRegion(query: RevenueQueryDto) {
    const qb = this.bookingRepository
      .createQueryBuilder('booking')
      .innerJoin('booking.tourSchedule', 'schedule')
      .innerJoin('schedule.tour', 'tour')
      .innerJoin('tour.category', 'category')
      .select('category.region', 'region')
      .addSelect('COALESCE(SUM(booking.totalPrice), 0)', 'revenue')
      .where('booking.status IN (:...statuses)', { statuses: REVENUE_STATUSES });
    this.applyDateRange(qb, query);
    const rows = await qb
      .groupBy('category.region')
      .orderBy('category.region', 'ASC')
      .getRawMany<{ region: string; revenue: string }>();

    return rows.map((row) => ({ region: row.region, revenue: Number(row.revenue) }));
  }

  async exportCsv(query: RevenueQueryDto) {
    const [revenue, byStatus, topTours, byDay] = await Promise.all([
      this.getRevenue(query),
      this.getBookingsByStatus(query),
      this.getTopTours(query),
      this.getRevenueByDay(query),
    ]);

    const lines: string[] = [];
    lines.push('BÁO CÁO THỐNG KÊ VIETTOUR');
    lines.push(`Khoảng thời gian,${revenue.from ?? 'tất cả'},${revenue.to ?? 'tất cả'}`);
    lines.push('');
    lines.push('Tổng quan');
    lines.push('Tổng doanh thu,Tổng đơn (đã xác nhận/hoàn thành)');
    lines.push(`${revenue.totalRevenue},${revenue.totalBookings}`);
    lines.push('');
    lines.push('Doanh thu theo ngày');
    lines.push('Ngày,Doanh thu');
    for (const row of byDay) {
      lines.push(`${row.day},${row.revenue}`);
    }
    lines.push('');
    lines.push('Số đơn theo trạng thái');
    lines.push('Trạng thái,Số lượng');
    for (const row of byStatus) {
      lines.push(`${STATUS_LABEL_VI[row.status] ?? row.status},${row.count}`);
    }
    lines.push('');
    lines.push('Top tour bán chạy');
    lines.push('Tên tour,Số đơn,Doanh thu');
    for (const row of topTours) {
      lines.push(`"${row.tourName.replace(/"/g, '""')}",${row.bookingCount},${row.revenue}`);
    }

    return lines.join('\n');
  }
}
