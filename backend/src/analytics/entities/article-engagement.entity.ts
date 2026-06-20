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
import { Article } from '../../articles/entities/article.entity';
import { Site } from '../../sites/entities/site.entity';

@Entity('article_engagements')
@Index(['articleId', 'createdAt'])
export class ArticleEngagement {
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

  @Column({ name: 'visitor_id', nullable: true })
  visitorId: string; // From cookie/session to aggregate per session

  @Column({ type: 'int', name: 'max_scroll_depth', default: 0 })
  maxScrollDepth: number; // 25, 50, 75, 100

  @Column({ type: 'int', name: 'time_on_page', default: 0 })
  timeOnPage: number; // in seconds

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}
