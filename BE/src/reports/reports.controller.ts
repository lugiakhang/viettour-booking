import { Controller, Get, Query, Res, UseGuards } from '@nestjs/common';
import type { Response } from 'express';
import { ReportsService } from './reports.service.js';
import { RevenueQueryDto } from './dto/revenue-query.dto.js';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import { RolesGuard } from '../auth/guards/roles.guard.js';
import { Roles } from '../auth/decorators/roles.decorator.js';
import { UserRole } from '../entities/user.entity.js';

@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.ADMIN)
@Controller('reports')
export class ReportsController {
  constructor(private readonly reportsService: ReportsService) {}

  @Get('revenue')
  getRevenue(@Query() query: RevenueQueryDto) {
    return this.reportsService.getRevenue(query);
  }

  @Get('top-tours')
  getTopTours(@Query() query: RevenueQueryDto) {
    return this.reportsService.getTopTours(query);
  }

  @Get('bookings-by-status')
  getBookingsByStatus(@Query() query: RevenueQueryDto) {
    return this.reportsService.getBookingsByStatus(query);
  }

  @Get('revenue-by-day')
  getRevenueByDay(@Query() query: RevenueQueryDto) {
    return this.reportsService.getRevenueByDay(query);
  }

  @Get('revenue-by-region')
  getRevenueByRegion(@Query() query: RevenueQueryDto) {
    return this.reportsService.getRevenueByRegion(query);
  }

  @Get('export')
  async exportCsv(@Query() query: RevenueQueryDto, @Res() res: Response) {
    const csv = await this.reportsService.exportCsv(query);
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', 'attachment; filename="bao-cao-thong-ke.csv"');
    res.send('﻿' + csv);
  }
}
