import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { PaymentConfig } from '../entities/payment-config.entity.js';
import { UpdatePaymentConfigDto } from './dto/update-payment-config.dto.js';

const DEFAULTS = {
  bankBin: '970422',
  bankName: 'MB Bank',
  accountNo: '0123456789',
  accountName: 'VIETTOUR TRAVEL',
};

@Injectable()
export class PaymentConfigService {
  constructor(
    @InjectRepository(PaymentConfig)
    private readonly configRepository: Repository<PaymentConfig>,
  ) {}

  async getConfigEntity() {
    const configs = await this.configRepository.find({ take: 1 });
    if (configs.length > 0) {
      return configs[0];
    }
    const created = this.configRepository.create(DEFAULTS);
    return this.configRepository.save(created);
  }

  async getConfig() {
    return this.getConfigEntity();
  }

  async updateConfig(dto: UpdatePaymentConfigDto) {
    const config = await this.getConfigEntity();
    config.bankBin = dto.bankBin;
    config.bankName = dto.bankName;
    config.accountNo = dto.accountNo;
    config.accountName = dto.accountName;
    return this.configRepository.save(config);
  }
}
