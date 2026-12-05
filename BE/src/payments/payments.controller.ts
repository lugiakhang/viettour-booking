import {
  BadRequestException,
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  UploadedFile,
  UseGuards,
  UseInterceptors,
  Body,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { extname, join } from 'node:path';
import { mkdirSync } from 'node:fs';
import { randomBytes } from 'node:crypto';
import { PaymentsService } from './payments.service.js';
import { ReviewPaymentProofDto } from './dto/review-payment-proof.dto.js';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import { RolesGuard } from '../auth/guards/roles.guard.js';
import { Roles } from '../auth/decorators/roles.decorator.js';
import { CurrentUser } from '../auth/decorators/current-user.decorator.js';
import { UserRole } from '../entities/user.entity.js';

const uploadDir = join(process.cwd(), 'uploads', 'payment-proofs');

@UseGuards(JwtAuthGuard)
@Controller()
export class PaymentsController {
  constructor(private readonly paymentsService: PaymentsService) {}

  @Get('bookings/:id/payment-qr')
  getPaymentQr(
    @Param('id', ParseUUIDPipe) bookingId: string,
    @CurrentUser() user: { id: string; role: UserRole },
  ) {
    return this.paymentsService.generatePaymentQr(bookingId, user);
  }

  @Post('bookings/:id/payment-proof')
  @UseInterceptors(
    FileInterceptor('file', {
      storage: diskStorage({
        destination: (_req, _file, cb) => {
          mkdirSync(uploadDir, { recursive: true });
          cb(null, uploadDir);
        },
        filename: (_req, file, cb) => {
          const ext = extname(file.originalname) || '.png';
          cb(null, `proof-${Date.now()}-${randomBytes(4).toString('hex')}${ext}`);
        },
      }),
      limits: { fileSize: 5 * 1024 * 1024 },
      fileFilter: (_req, file, cb) => {
        if (!file.mimetype.startsWith('image/')) {
          cb(new BadRequestException('Chỉ chấp nhận file ảnh'), false);
          return;
        }
        cb(null, true);
      },
    }),
  )
  uploadPaymentProof(
    @Param('id', ParseUUIDPipe) bookingId: string,
    @CurrentUser() user: { id: string },
    @UploadedFile() file: Express.Multer.File,
  ) {
    return this.paymentsService.uploadPaymentProof(bookingId, user.id, file);
  }

  @UseGuards(RolesGuard)
  @Roles(UserRole.STAFF, UserRole.ADMIN)
  @Patch('payment-proofs/:id/review')
  reviewPaymentProof(
    @Param('id', ParseUUIDPipe) proofId: string,
    @CurrentUser() user: { id: string },
    @Body() dto: ReviewPaymentProofDto,
  ) {
    return this.paymentsService.reviewPaymentProof(proofId, user.id, dto);
  }
}
