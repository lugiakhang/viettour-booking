import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, CreateDateColumn } from 'typeorm';
import { Tour } from './tour.entity.js';
import { User } from './user.entity.js';
import { Booking } from './booking.entity.js';

@Entity('reviews')
export class Review {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => Tour, (tour) => tour.reviews)
  tour: Tour;

  @ManyToOne(() => User)
  user: User;

  @ManyToOne(() => Booking)
  booking: Booking;

  @Column({ type: 'smallint' })
  rating: number;

  @Column({ type: 'text', nullable: true })
  comment: string;

  @CreateDateColumn()
  createdAt: Date;
}
