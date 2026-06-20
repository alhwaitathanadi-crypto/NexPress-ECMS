import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';

@Entity('trends')
export class Trend {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  topic: string;

  @Column()
  source: string; // 'google', 'twitter', 'rss', etc.

  @Column({ nullable: true })
  countryCode: string; // 'US', 'SA', 'EG', etc.

  @Column({ nullable: true })
  category: string; // 'tech', 'sports', 'politics', etc.

  @Column({ type: 'int', default: 0 })
  volume: number;

  @Column({ type: 'simple-json', nullable: true })
  suggestions: {
    title: string;
    hook: string;
    suggestedCategory: string;
  }[];

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
