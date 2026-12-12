import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Booking, BookingStatus } from '../entities/booking.entity.js';
import { RevenueQueryDto } from './dto/revenue-query.dto.js';

@Injectable()
export class ReportsService {
  constructor(
    @InjectRepository(Booking)
    private readonly bookingRepository: Repository<Booking>,
  ) {}

  async getRevenue(query: RevenueQueryDto) {
    const qb = this.bookingRepository
      .createQueryBuilder('booking')
      .select('COALESCE(SUM(booking.totalPrice), 0)', 'totalRevenue')
      .addSelect('COUNT(booking.id)', 'totalBookings')
      .where('booking.status IN (:...statuses)', {
        statuses: [BookingStatus.CONFIRMED, BookingStatus.COMPLETED],
      });

    if (query.from) {
      qb.andWhere('booking.createdAt >= :from', { from: new Date(query.from) });
    }
    if (query.to) {
      const toDate = new Date(query.to);
      toDate.setHours(23, 59, 59, 999);
      qb.andWhere('booking.createdAt <= :to', { to: toDate });
    }

    const raw = await qb.getRawOne<{ totalRevenue: string; totalBookings: string }>();
    return {
      totalRevenue: Number(raw?.totalRevenue ?? 0),
      totalBookings: Number(raw?.totalBookings ?? 0),
      from: query.from ?? null,
      to: query.to ?? null,
    };
  }

  async getTopTours() {
    const rows = await this.bookingRepository
      .createQueryBuilder('booking')
      .innerJoin('booking.tourSchedule', 'schedule')
      .innerJoin('schedule.tour', 'tour')
      .select('tour.id', 'tourId')
      .addSelect('tour.name', 'tourName')
      .addSelect('COUNT(booking.id)', 'bookingCount')
      .addSelect('COALESCE(SUM(booking.totalPrice), 0)', 'revenue')
      .where('booking.status IN (:...statuses)', {
        statuses: [BookingStatus.CONFIRMED, BookingStatus.COMPLETED],
      })
      .groupBy('tour.id')
      .addGroupBy('tour.name')
      .orderBy('"bookingCount"', 'DESC')
      .limit(10)
      .getRawMany<{ tourId: string; tourName: string; bookingCount: string; revenue: string }>();

    return rows.map((row) => ({
      tourId: row.tourId,
      tourName: row.tourName,
      bookingCount: Number(row.bookingCount),
      revenue: Number(row.revenue),
    }));
  }

  async getBookingsByStatus() {
    const rows = await this.bookingRepository
      .createQueryBuilder('booking')
      .select('booking.status', 'status')
      .addSelect('COUNT(booking.id)', 'count')
      .groupBy('booking.status')
      .getRawMany<{ status: BookingStatus; count: string }>();

    return rows.map((row) => ({
      status: row.status,
      count: Number(row.count),
    }));
  }

  private applyDateRange(
    qb: ReturnType<Repository<Booking>['createQueryBuilder']>,
    query: RevenueQueryDto,
  ) {
    if (query.from) {
      qb.andWhere('booking.createdAt >= :from', { from: new Date(query.from) });
    }
    if (query.to) {
      const toDate = new Date(query.to);
      toDate.setHours(23, 59, 59, 999);
      qb.andWhere('booking.createdAt <= :to', { to: toDate });
    }
    return qb;
  }

  async getRevenueByDay(query: RevenueQueryDto) {
    const qb = this.bookingRepository
      .createQueryBuilder('booking')
      .select("TO_CHAR(booking.createdAt, 'YYYY-MM-DD')", 'day')
      .addSelect('COALESCE(SUM(booking.totalPrice), 0)', 'revenue')
      .where('booking.status IN (:...statuses)', {
        statuses: [BookingStatus.CONFIRMED, BookingStatus.COMPLETED],
      });
    this.applyDateRange(qb, query);
    const rows = await qb
      .groupBy("TO_CHAR(booking.createdAt, 'YYYY-MM-DD')")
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
      .where('booking.status IN (:...statuses)', {
        statuses: [BookingStatus.CONFIRMED, BookingStatus.COMPLETED],
      });
    this.applyDateRange(qb, query);
    const rows = await qb
      .groupBy('category.region')
      .getRawMany<{ region: string; revenue: string }>();

    return rows.map((row) => ({ region: row.region, revenue: Number(row.revenue) }));
  }

  async exportCsv(query: RevenueQueryDto) {
    const [revenue, byStatus, topTours, byDay] = await Promise.all([
      this.getRevenue(query),
      this.getBookingsByStatus(),
      this.getTopTours(),
      this.getRevenueByDay(query),
    ]);

    const lines: string[] = [];
    lines.push('BAO CAO THONG KE VIETTOUR');
    lines.push(`Khoang thoi gian,${revenue.from ?? 'tat ca'},${revenue.to ?? 'tat ca'}`);
    lines.push('');
    lines.push('Tong quan');
    lines.push('Tong doanh thu,Tong don (da duyet/hoan thanh)');
    lines.push(`${revenue.totalRevenue},${revenue.totalBookings}`);
    lines.push('');
    lines.push('Doanh thu theo ngay');
    lines.push('Ngay,Doanh thu');
    for (const row of byDay) {
      lines.push(`${row.day},${row.revenue}`);
    }
    lines.push('');
    lines.push('So don theo trang thai');
    lines.push('Trang thai,So luong');
    for (const row of byStatus) {
      lines.push(`${row.status},${row.count}`);
    }
    lines.push('');
    lines.push('Top tour ban chay');
    lines.push('Ten tour,So don,Doanh thu');
    for (const row of topTours) {
      lines.push(`"${row.tourName.replace(/"/g, '""')}",${row.bookingCount},${row.revenue}`);
    }

    return lines.join('\n');
  }
}
