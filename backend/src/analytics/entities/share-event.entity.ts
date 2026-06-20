import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
  Index,
} from 'typeorm';
import { Article } from '../../articles/entities/article.entity';
import { Site } from '../../sites/entities/site.entity';

@Entity('share_events')
@Index(['articleId', 'createdAt'])
export class ShareEvent {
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

  @Column()
  platform: string; // 'twitter', 'whatsapp', 'facebook', 'linkedin', etc.

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;
}
