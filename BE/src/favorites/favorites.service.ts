import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Favorite } from '../entities/favorite.entity.js';
import { User } from '../entities/user.entity.js';
import { Tour } from '../entities/tour.entity.js';

@Injectable()
export class FavoritesService {
  constructor(
    @InjectRepository(Favorite)
    private readonly favoriteRepository: Repository<Favorite>,
  ) {}

  findMine(userId: string) {
    return this.favoriteRepository
      .createQueryBuilder('favorite')
      .innerJoinAndSelect('favorite.tour', 'tour')
      .leftJoinAndSelect('tour.category', 'category')
      .where('favorite.userId = :userId', { userId })
      .orderBy('favorite.createdAt', 'DESC')
      .getMany();
  }

  async add(userId: string, tourId: string) {
    const existing = await this.favoriteRepository.findOne({
      where: { user: { id: userId }, tour: { id: tourId } },
    });
    if (existing) {
      return existing;
    }
    const favorite = this.favoriteRepository.create({
      user: { id: userId } as User,
      tour: { id: tourId } as Tour,
    });
    return this.favoriteRepository.save(favorite);
  }

  async remove(userId: string, tourId: string) {
    await this.favoriteRepository.delete({
      user: { id: userId } as User,
      tour: { id: tourId } as Tour,
    });
    return { message: 'Đã xóa khỏi danh sách yêu thích' };
  }
}
