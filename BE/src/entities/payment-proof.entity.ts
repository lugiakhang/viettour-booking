import { Entity, PrimaryGeneratedColumn, Column, OneToOne, JoinColumn, ManyToOne, CreateDateColumn } from 'typeorm';
import type { Relation } from 'typeorm';
import { Booking } from './booking.entity.js';
import { User } from './user.entity.js';

export enum ReviewStatus {
  PENDING = 'pending',
  APPROVED = 'approved',
  REJECTED = 'rejected',
}

@Entity('payment_proofs')
export class PaymentProof {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @OneToOne(() => Booking, (booking) => booking.paymentProof)
  @JoinColumn()
  booking: Relation<Booking>;

  @Column()
  imageUrl: string;

  @CreateDateColumn()
  uploadedAt: Date;

  @ManyToOne(() => User, { nullable: true })
  reviewedBy: Relation<User> | null;

  @Column({ type: 'timestamp', nullable: true })
  reviewedAt: Date | null;

  @Column({ type: 'enum', enum: ReviewStatus, default: ReviewStatus.PENDING })
  reviewStatus: ReviewStatus;
}
