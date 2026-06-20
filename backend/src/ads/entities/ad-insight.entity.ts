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
import { AdCreative } from './ad-creative.entity';
import { Site } from '../../sites/entities/site.entity';

@Entity('ad_insights')
@Index(['creativeId', 'siteId', 'date'], { unique: true })
export class AdInsight {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'creative_id' })
  @Index()
  creativeId: string;

  @ManyToOne(() => AdCreative, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'creative_id' })
  creative: AdCreative;

  @Column({ name: 'site_id' })
  @Index()
  siteId: string;

  @ManyToOne(() => Site, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'site_id' })
  site: Site;

  @Column({ type: 'date' })
  @Index()
  date: string;

  @Column({ default: 0 })
  impressions: number;

  @Column({ default: 0 })
  clicks: number;

  @Column({ type: 'float', precision: 12, scale: 2, default: 0 })
  revenue: number;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}
