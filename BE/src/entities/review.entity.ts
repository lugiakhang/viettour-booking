import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, CreateDateColumn } from 'typeorm';
import type { Relation } from 'typeorm';
import { Tour } from './tour.entity.js';
import { User } from './user.entity.js';
import { Booking } from './booking.entity.js';

@Entity('reviews')
export class Review {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => Tour, (tour) => tour.reviews)
  tour: Relation<Tour>;

  @ManyToOne(() => User)
  user: Relation<User>;

  @ManyToOne(() => Booking)
  booking: Relation<Booking>;

  @Column({ type: 'smallint' })
  rating: number;

  @Column({ type: 'text', nullable: true })
  comment: string;

  @Column({ type: 'simple-array', nullable: true })
  images: string[] | null;

  @CreateDateColumn()
  createdAt: Date;
}
