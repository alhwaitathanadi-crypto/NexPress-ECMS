import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  Index,
} from 'typeorm';

@Entity('subscribers')
@Index(['email', 'siteId'], { unique: true })
export class Subscriber {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  email: string;

  @Column({ type: 'uuid', name: 'site_id' })
  siteId: string;

  @Column({ name: 'is_active', default: true })
  isActive: boolean;

  @Column({ type: 'simple-json', nullable: true })
  tags: string[];

  @Column({ type: 'simple-json', nullable: true })
  channels: string[]; // ['email', 'push', 'whatsapp']

  @Column({ type: 'simple-json', nullable: true })
  preferences: {
    categories: string[];
    format: 'brief' | 'detailed';
    language: 'ar' | 'en' | 'both';
  };

  @Column({ name: 'delivery_timing', nullable: true, default: 'any' })
  deliveryTiming: string; // '08:00', '20:00', 'any'

  @Column({ type: 'simple-json', nullable: true, name: 'push_subscription' })
  pushSubscription: any; // WebPush Subscription object

  @CreateDateColumn({ name: 'subscribed_at' })
  subscribedAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}
