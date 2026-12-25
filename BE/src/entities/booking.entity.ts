import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  OneToMany,
  OneToOne,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';
import type { Relation } from 'typeorm';
import { User } from './user.entity.js';
import { TourSchedule } from './tour-schedule.entity.js';
import { BookingDetail } from './booking-detail.entity.js';
import { PaymentProof } from './payment-proof.entity.js';

export enum BookingStatus {
  PENDING = 'pending',
  CONFIRMED = 'confirmed',
  REJECTED = 'rejected',
  CANCELLED = 'cancelled',
  COMPLETED = 'completed',
}

@Entity('bookings')
export class Booking {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => User)
  user: Relation<User>;

  @ManyToOne(() => TourSchedule, (schedule) => schedule.bookings)
  tourSchedule: Relation<TourSchedule>;

  @Column({ unique: true })
  bookingCode: string;

  @Column({ type: 'decimal', precision: 12, scale: 0 })
  totalPrice: number;

  @Column({ type: 'enum', enum: BookingStatus, default: BookingStatus.PENDING })
  status: BookingStatus;

  @Column({ type: 'text', nullable: true })
  note: string;

  // Người đặt khai ở form (có thể đặt hộ). Đơn cũ để trống, giao diện lùi về thông tin tài khoản.
  @Column({ type: 'varchar', nullable: true })
  contactName: string | null;

  @Column({ type: 'varchar', nullable: true })
  contactPhone: string | null;

  @Column({ type: 'varchar', nullable: true })
  contactEmail: string | null;

  @OneToMany(() => BookingDetail, (detail) => detail.booking)
  details: BookingDetail[];

  @OneToOne(() => PaymentProof, (proof) => proof.booking)
  paymentProof: Relation<PaymentProof>;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
