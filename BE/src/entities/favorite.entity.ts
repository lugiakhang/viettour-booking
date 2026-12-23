import { Entity, PrimaryGeneratedColumn, ManyToOne, CreateDateColumn, Unique } from 'typeorm';
import type { Relation } from 'typeorm';
import { Tour } from './tour.entity.js';
import { User } from './user.entity.js';

@Entity('favorites')
@Unique(['user', 'tour'])
export class Favorite {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  user: Relation<User>;

  @ManyToOne(() => Tour, { onDelete: 'CASCADE' })
  tour: Relation<Tour>;

  @CreateDateColumn()
  createdAt: Date;
}
