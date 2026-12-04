import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, OneToMany, CreateDateColumn } from 'typeorm';
import type { Relation } from 'typeorm';
import { Tour } from './tour.entity.js';
import { Booking } from './booking.entity.js';

@Entity('tour_schedules')
export class TourSchedule {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => Tour, (tour) => tour.schedules)
  tour: Relation<Tour>;

  @Column({ type: 'date' })
  departureDate: string;

  @Column()
  maxSeats: number;

  @Column({ default: 0 })
  bookedSeats: number;

  @Column({ type: 'decimal', precision: 12, scale: 0, nullable: true })
  priceOverride: number | null;

  @OneToMany(() => Booking, (booking) => booking.tourSchedule)
  bookings: Booking[];

  @CreateDateColumn()
  createdAt: Date;
}
