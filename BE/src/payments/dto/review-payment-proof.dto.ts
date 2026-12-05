import { IsEnum } from 'class-validator';
import { ReviewStatus } from '../../entities/payment-proof.entity.js';

export class ReviewPaymentProofDto {
  @IsEnum([ReviewStatus.APPROVED, ReviewStatus.REJECTED], {
    message: 'reviewStatus chỉ chấp nhận approved hoặc rejected',
  })
  reviewStatus: ReviewStatus.APPROVED | ReviewStatus.REJECTED;
}
