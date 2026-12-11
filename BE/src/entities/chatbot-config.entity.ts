import { Entity, PrimaryGeneratedColumn, Column, UpdateDateColumn } from 'typeorm';

@Entity('chatbot_configs')
export class ChatbotConfig {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'text' })
  systemPrompt: string;

  @Column({ type: 'varchar', nullable: true })
  apiKey: string | null;

  @UpdateDateColumn()
  updatedAt: Date;
}
