import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
  Index,
} from 'typeorm';
import { Article } from './article.entity';
import { Site } from '../../sites/entities/site.entity';

@Entity('article_views')
@Index(['articleId', 'createdAt'])
@Index(['siteId', 'createdAt'])
export class ArticleView {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'article_id' })
  articleId: string;

  @ManyToOne(() => Article, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'article_id' })
  article: Article;

  @Column({ name: 'site_id' })
  siteId: string;

  @ManyToOne(() => Site, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'site_id' })
  site: Site;

  @Column({ name: 'ip_hash', nullable: true })
  ipHash: string; // For unique view counting if needed

  @Column({ name: 'user_agent', nullable: true })
  userAgent: string;

  @Column({ nullable: true })
  referrer: string;

  @Column({ type: 'simple-json', nullable: true })
  metadata: any; // Device type, location, etc.

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;
}
