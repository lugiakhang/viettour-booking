import { Entity, PrimaryGeneratedColumn, Column, ManyToOne } from 'typeorm';
import type { Relation } from 'typeorm';
import { Tour } from './tour.entity.js';

@Entity('tour_images')
export class TourImage {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => Tour, (tour) => tour.images)
  tour: Relation<Tour>;

  @Column()
  imageUrl: string;
}
