import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  OneToMany,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';
import type { Relation } from 'typeorm';
import { Category } from './category.entity.js';
import { TourImage } from './tour-image.entity.js';
import { TourSchedule } from './tour-schedule.entity.js';
import { Review } from './review.entity.js';

export enum TourStatus {
  ACTIVE = 'active',
  INACTIVE = 'inactive',
}

/** Một ngày trong lịch trình; ngày thứ mấy = vị trí trong mảng. */
export interface TourItineraryDay {
  title: string;
  description: string;
}

@Entity('tours')
export class Tour {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  name: string;

  @Column({ type: 'text' })
  description: string;

  @Column({ type: 'decimal', precision: 12, scale: 0 })
  price: number;

  @ManyToOne(() => Category, (category) => category.tours)
  category: Relation<Category>;

  @Column({ nullable: true })
  thumbnailUrl: string;

  @Column({ nullable: true })
  subtitle: string;

  @Column({ nullable: true })
  durationLabel: string;

  @Column({ type: 'jsonb', nullable: true })
  itinerary: TourItineraryDay[] | null;

  @Column({ type: 'enum', enum: TourStatus, default: TourStatus.ACTIVE })
  status: TourStatus;

  @OneToMany(() => TourImage, (image) => image.tour)
  images: TourImage[];

  @OneToMany(() => TourSchedule, (schedule) => schedule.tour)
  schedules: TourSchedule[];

  @OneToMany(() => Review, (review) => review.tour)
  reviews: Review[];

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
