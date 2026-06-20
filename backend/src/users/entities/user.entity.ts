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
import { Site } from '../../sites/entities/site.entity';
import { Role } from './role.entity';
import {
  SubscriptionTier,
  SubscriptionStatus,
} from '../enums/subscription.enum';

@Entity('users')
export class User {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ unique: true })
  email: string;

  @Column({ name: 'password_hash' })
  passwordHash: string;

  @ManyToOne(() => Role, (role) => role.users, { nullable: true })
  @JoinColumn({ name: 'role_id' })
  role: Role;

  @Column({ name: 'role_id', nullable: true })
  roleId: string;

  @Column({ type: 'simple-json', name: 'permissions_override', default: '[]' })
  permissionsOverride: string[];

  @Column({
    type: 'varchar',
    default: 'FREE',
    name: 'subscription_tier',
  })
  subscriptionTier: string;

  @Column({
    type: 'varchar',
    default: 'inactive',
    name: 'subscription_status',
  })
  subscriptionStatus: string;

  @Column({ name: 'stripe_customer_id', nullable: true })
  stripeCustomerId: string;

  @Column({ type: 'datetime', name: 'subscription_ends_at', nullable: true })
  subscriptionEndsAt: Date;

  @Column({ name: 'full_name', nullable: true })
  fullName: string;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;

  @Column({ name: 'site_id', nullable: true })
  @Index()
  siteId: string;

  @ManyToOne(() => Site, { nullable: true })
  @JoinColumn({ name: 'site_id' })
  site: Site;

  @Column({ type: 'simple-json', nullable: true, default: '{}' })
  settings: {
    bio?: string;
    avatar?: string;
    socialLinks?: {
      twitter?: string;
      facebook?: string;
      linkedin?: string;
    };
    preferences?: {
      language?: string;
      theme?: string;
      notifications?: {
        enabled: boolean;
        articleStatus: boolean;
        articleComment: boolean;
        mentions: boolean;
        systemAlerts: boolean;
      };
    };
  };

  @Column({ name: 'push_token', nullable: true })
  pushToken?: string;

  @Column({ default: false, name: 'is_2fa_enabled' })
  is2FAEnabled: boolean;

  @Column({ name: 'two_factor_secret', nullable: true, select: false })
  twoFactorSecret?: string;
}
