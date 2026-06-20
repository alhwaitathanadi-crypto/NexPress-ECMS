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
import { AdCampaign } from './ad-campaign.entity';
import {
  AdPlacementType,
  AdPricingModel,
  AdCreativeType,
} from '../enums/ads.enum';

@Entity('ad_creatives')
export class AdCreative {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  name: string;

  @Column({
    type: 'simple-enum',
    enum: AdCreativeType,
    default: AdCreativeType.IMAGE,
  })
  type: AdCreativeType;

  @Column({ type: 'text' })
  content: string; // URL for images, HTML or Script snippet for others

  @Column({ nullable: true, name: 'target_url' })
  targetUrl: string;

  @Column({
    type: 'simple-enum',
    enum: AdPlacementType,
    default: AdPlacementType.SIDEBAR,
  })
  @Index()
  placement: AdPlacementType;

  @Column({
    type: 'simple-enum',
    enum: AdPricingModel,
    default: AdPricingModel.FLAT,
    name: 'pricing_model',
  })
  pricingModel: AdPricingModel;

  @Column({
    type: 'float',
    precision: 12,
    scale: 2,
    default: 0,
    name: 'price_per_unit',
  })
  pricePerUnit: number;

  @Column({ default: 0 })
  impressions: number;

  @Column({ default: 0 })
  clicks: number;

  @Column({
    type: 'float',
    precision: 12,
    scale: 2,
    default: 0,
    name: 'total_revenue',
  })
  totalRevenue: number;

  @Column({ name: 'campaign_id' })
  @Index()
  campaignId: string;

  @ManyToOne(() => AdCampaign, (campaign) => campaign.creatives, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'campaign_id' })
  campaign: AdCampaign;

  @Column({ name: 'site_id' })
  @Index()
  siteId: string;

  @Column({ default: true, name: 'is_active' })
  isActive: boolean;

  @Column({ default: 0 })
  priority: number; // For tie-breaking multiple creative for the same placement

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}
