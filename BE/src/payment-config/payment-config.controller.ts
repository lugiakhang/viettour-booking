import { Body, Controller, Get, Patch, UseGuards } from '@nestjs/common';
import { PaymentConfigService } from './payment-config.service.js';
import { UpdatePaymentConfigDto } from './dto/update-payment-config.dto.js';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import { RolesGuard } from '../auth/guards/roles.guard.js';
import { Roles } from '../auth/decorators/roles.decorator.js';
import { UserRole } from '../entities/user.entity.js';

@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.ADMIN)
@Controller('payment-config')
export class PaymentConfigController {
  constructor(private readonly paymentConfigService: PaymentConfigService) {}

  @Get()
  getConfig() {
    return this.paymentConfigService.getConfig();
  }

  @Patch()
  updateConfig(@Body() dto: UpdatePaymentConfigDto) {
    return this.paymentConfigService.updateConfig(dto);
  }
}
