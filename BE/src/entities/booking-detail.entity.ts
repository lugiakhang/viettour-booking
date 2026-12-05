import { Entity, PrimaryGeneratedColumn, Column, ManyToOne } from 'typeorm';
import type { Relation } from 'typeorm';
import { Booking } from './booking.entity.js';

export enum PassengerType {
  ADULT = 'adult',
  CHILD = 'child',
  INFANT = 'infant',
}

@Entity('booking_details')
export class BookingDetail {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => Booking, (booking) => booking.details)
  booking: Relation<Booking>;

  @Column()
  passengerName: string;

  @Column({ type: 'date', nullable: true })
  passengerDob: string;

  @Column({ type: 'enum', enum: PassengerType })
  passengerType: PassengerType;
}
