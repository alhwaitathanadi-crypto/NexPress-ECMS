import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  OneToMany,
} from 'typeorm';
import { Site } from '../../sites/entities/site.entity';

@Entity('tenants')
export class Tenant {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  name: string;

  @Column({ unique: true })
  slug: string;

  @Column({
    type: 'simple-enum',
    enum: ['active', 'suspended', 'trial'],
    default: 'trial',
  })
  status: string;

  @Column({
    type: 'simple-enum',
    enum: ['starter', 'pro', 'enterprise'],
    default: 'starter',
  })
  plan: string;

  @Column({ name: 'expires_at', type: 'datetime', nullable: true })
  expiresAt: Date;

  @OneToMany(() => Site, (site) => site.tenant)
  sites: Site[];

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}
