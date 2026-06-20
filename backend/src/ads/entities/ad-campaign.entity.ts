import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  OneToMany,
  JoinColumn,
  Index,
} from 'typeorm';
import { Site } from '../../sites/entities/site.entity';
import { AdCreative } from './ad-creative.entity';
import { AdStatus } from '../enums/ads.enum';

@Entity('ad_campaigns')
export class AdCampaign {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  name: string;

  @Column({ type: 'text', nullable: true })
  description: string;

  @Column({
    type: 'simple-enum',
    enum: AdStatus,
    default: AdStatus.SCHEDULED,
  })
  @Index()
  status: AdStatus;

  @Column({ type: 'datetime', name: 'start_date' })
  startDate: Date;

  @Column({ type: 'datetime', name: 'end_date' })
  endDate: Date;

  @Column({ type: 'float', precision: 12, scale: 2, default: 0 })
  budget: number;

  @Column({
    type: 'float',
    precision: 12,
    scale: 2,
    default: 0,
    name: 'total_revenue',
  })
  totalRevenue: number;

  @Column({ name: 'site_id' })
  @Index()
  siteId: string;

  @ManyToOne(() => Site, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'site_id' })
  site: Site;

  @OneToMany(() => AdCreative, (creative) => creative.campaign)
  creatives: AdCreative[];

  @Column({ default: true, name: 'is_active' })
  isActive: boolean;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}
