import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseUUIDPipe,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ReviewsService } from './reviews.service.js';
import { CreateReviewDto } from './dto/create-review.dto.js';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import { CurrentUser } from '../auth/decorators/current-user.decorator.js';
import { UserRole } from '../entities/user.entity.js';

@Controller()
export class ReviewsController {
  constructor(private readonly reviewsService: ReviewsService) {}

  @UseGuards(JwtAuthGuard)
  @Post('reviews')
  create(@CurrentUser() user: { id: string }, @Body() dto: CreateReviewDto) {
    return this.reviewsService.create(user.id, dto);
  }

  @Get('tours/:id/reviews')
  findByTour(@Param('id', ParseUUIDPipe) tourId: string) {
    return this.reviewsService.findByTour(tourId);
  }

  @Get('reviews/recent')
  findRecent(@Query('limit') limit?: string) {
    return this.reviewsService.findRecent(limit ? Number(limit) : 6);
  }

  @UseGuards(JwtAuthGuard)
  @Delete('reviews/:id')
  remove(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser() user: { id: string; role: UserRole },
  ) {
    return this.reviewsService.remove(id, user);
  }
}
