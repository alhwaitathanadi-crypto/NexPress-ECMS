import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';

export interface SiteSettings {
  stripeSecret?: string;
  stripeWebhook?: string;
  stripePublishable?: string;
  stripePrices?: {
    free?: string;
    basic?: string;
    premium?: string;
  };
  apiKeys?: {
    stripeSecret?: string;
    stripeWebhook?: string;
    stripePublishable?: string;
    twitterApiKey?: string;
    twitterApiKeySecret?: string;
    twitterAccessToken?: string;
    twitterAccessTokenSecret?: string;
    facebookPageId?: string;
    facebookAccessToken?: string;
  };
  webhookUrl?: string;
  logoUrl?: string;
  faviconUrl?: string;
  faviconId?: string;
  primaryColor?: string;
  secondaryColor?: string;
  fontFamily?: string;
  customCSS?: string;
  allowCustomCSS?: boolean;
  [key: string]: any;
}

import { Tenant } from '../../tenants/entities/tenant.entity';
import { ManyToOne, JoinColumn } from 'typeorm';

@Entity('sites')
export class Site {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  name: string;

  @Column({ unique: true })
  domain: string;

  @Column({ nullable: true })
  logo: string;

  @Column({ nullable: true })
  description: string;

  @Column({ default: 'ar' })
  defaultLocale: string;

  @Column({ type: 'simple-json', nullable: true })
  settings: SiteSettings | null;

  @Column({ name: 'tenant_id', nullable: true })
  tenantId: string;

  @ManyToOne(() => Tenant, (tenant) => tenant.sites, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'tenant_id' })
  tenant: Tenant;

  @Column({
    type: 'simple-enum',
    enum: ['starter', 'pro', 'enterprise'],
    default: 'starter',
  })
  plan: string;

  @Column({ type: 'simple-json', nullable: true })
  limits: {
    maxUsers: number;
    maxStorageGB: number;
    aiCreditsPerMonth: number;
  };

  @Column({ default: true })
  isActive: boolean;

  @Column({ name: 'custom_domain', nullable: true, unique: true })
  customDomain: string;

  @Column({ name: 'domain_verified', default: false })
  domainVerified: boolean;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}
