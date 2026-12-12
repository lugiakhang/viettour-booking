import { Controller, Delete, Get, Param, ParseUUIDPipe, Post, UseGuards } from '@nestjs/common';
import { FavoritesService } from './favorites.service.js';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import { CurrentUser } from '../auth/decorators/current-user.decorator.js';

@UseGuards(JwtAuthGuard)
@Controller('favorites')
export class FavoritesController {
  constructor(private readonly favoritesService: FavoritesService) {}

  @Get('me')
  findMine(@CurrentUser() user: { id: string }) {
    return this.favoritesService.findMine(user.id);
  }

  @Post(':tourId')
  add(@CurrentUser() user: { id: string }, @Param('tourId', ParseUUIDPipe) tourId: string) {
    return this.favoritesService.add(user.id, tourId);
  }

  @Delete(':tourId')
  remove(@CurrentUser() user: { id: string }, @Param('tourId', ParseUUIDPipe) tourId: string) {
    return this.favoritesService.remove(user.id, tourId);
  }
}
