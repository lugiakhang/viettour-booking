import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PaymentConfig } from '../entities/payment-config.entity.js';
import { PaymentConfigService } from './payment-config.service.js';
import { PaymentConfigController } from './payment-config.controller.js';

@Module({
  imports: [TypeOrmModule.forFeature([PaymentConfig])],
  controllers: [PaymentConfigController],
  providers: [PaymentConfigService],
  exports: [PaymentConfigService],
})
export class PaymentConfigModule {}
