import { Entity, PrimaryGeneratedColumn, Column, ManyToOne } from 'typeorm';
import { Tour } from './tour.entity.js';

@Entity('tour_images')
export class TourImage {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => Tour, (tour) => tour.images)
  tour: Tour;

  @Column()
  imageUrl: string;
}
