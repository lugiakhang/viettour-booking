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
}
