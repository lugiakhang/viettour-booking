import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, OneToMany } from 'typeorm';
import { Tour } from './tour.entity.js';

export enum Region {
  MIEN_BAC = 'mien_bac',
  MIEN_TRUNG = 'mien_trung',
  MIEN_NAM = 'mien_nam',
}

@Entity('categories')
export class Category {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  name: string;

  @Column({ type: 'enum', enum: Region })
  region: Region;

  @CreateDateColumn()
  createdAt: Date;

  @OneToMany(() => Tour, (tour) => tour.category)
  tours: Tour[];
}
