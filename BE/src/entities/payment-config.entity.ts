import { Entity, PrimaryGeneratedColumn, Column, UpdateDateColumn } from 'typeorm';

@Entity('payment_configs')
export class PaymentConfig {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'varchar' })
  bankBin: string;

  @Column({ type: 'varchar' })
  bankName: string;

  @Column({ type: 'varchar' })
  accountNo: string;

  @Column({ type: 'varchar' })
  accountName: string;

  @UpdateDateColumn()
  updatedAt: Date;
}
