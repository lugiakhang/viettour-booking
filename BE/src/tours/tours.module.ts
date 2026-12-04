import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Category } from '../entities/category.entity.js';
import { Tour } from '../entities/tour.entity.js';
import { TourImage } from '../entities/tour-image.entity.js';
import { TourSchedule } from '../entities/tour-schedule.entity.js';
import { ToursController } from './tours.controller.js';
import { ToursService } from './tours.service.js';

@Module({
  imports: [TypeOrmModule.forFeature([Tour, Category, TourImage, TourSchedule])],
  controllers: [ToursController],
  providers: [ToursService],
  exports: [ToursService],
})
export class ToursModule {}
