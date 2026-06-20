import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
  Index,
} from 'typeorm';
import { User } from '../../users/entities/user.entity';

export enum CampaignStatus {
  DRAFT = 'DRAFT',
  SCHEDULED = 'SCHEDULED',
  SENDING = 'SENDING',
  SENT = 'SENT',
  FAILED = 'FAILED',
}

@Entity('newsletter_campaigns')
export class NewsletterCampaign {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uuid', name: 'site_id' })
  @Index()
  siteId: string;

  @Column()
  subject: string;

  @Column({ type: 'text' })
  content: string;

  @Column({ type: 'simple-json', nullable: true })
  designConfig: any;

  @Column({ type: 'text', nullable: true })
  htmlContent: string;

  @Column({
    type: 'simple-enum',
    enum: CampaignStatus,
    default: CampaignStatus.DRAFT,
  })
  status: CampaignStatus;

  @Column({ name: 'author_id' })
  authorId: string;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'author_id' })
  author: User;

  @Column({ name: 'scheduled_for', type: 'datetime', nullable: true })
  scheduledFor: Date;

  @Column({ name: 'sent_at', type: 'datetime', nullable: true })
  sentAt: Date;

  @Column({ name: 'sent_count', default: 0 })
  sentCount: number;

  @Column({ name: 'open_count', default: 0 })
  openCount: number;

  @Column({ name: 'click_count', default: 0 })
  clickCount: number;

  @Column({ type: 'simple-json', nullable: true, name: 'channel_stats' })
  channelStats: {
    email: { sent: number; opened: number };
    push: { sent: number; opened: number };
    whatsapp: { shares: number };
  };

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}
