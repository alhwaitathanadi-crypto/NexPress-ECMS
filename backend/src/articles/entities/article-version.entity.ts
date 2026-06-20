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
import { User } from '../../users/entities/user.entity';
import { ArticleStatus } from '../enums/article-status.enum';

@Entity('article_versions')
export class ArticleVersion {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'article_id' })
  @Index()
  articleId: string;

  @ManyToOne(() => Article)
  @JoinColumn({ name: 'article_id' })
  article: Article;

  @Column({ type: 'simple-json' })
  snapshot: {
    title: string;
    subtitle?: string;
    content: string;
    excerpt?: string;
    status: ArticleStatus;
    metaTags?: any;
    featuredImage?: string;
  };

  @Column({ name: 'saved_by_id' })
  @Index()
  savedById: string;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'saved_by_id' })
  savedBy: User;

  @Column({ name: 'change_note', nullable: true })
  changeNote: string;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;
}
