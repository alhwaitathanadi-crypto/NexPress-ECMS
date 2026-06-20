import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
  Index,
  BeforeInsert,
} from 'typeorm';
import { nanoid } from 'nanoid';
import { ArticleStatus } from '../enums/article-status.enum';
import { User } from '../../users/entities/user.entity';
import { Category } from '../../categories/entities/category.entity';
import { Tag } from '../../tags/entities/tag.entity';
import { JoinTable, ManyToMany } from 'typeorm';

import { Site } from '../../sites/entities/site.entity';
import { Author } from '../../authors/entities/author.entity';

@Entity('articles')
export class Article {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'short_id', unique: true, nullable: true })
  @Index()
  shortId: string;

  @Column()
  title: string;

  @Column({ unique: true })
  @Index()
  slug: string;

  @Column({ nullable: true })
  subtitle: string;

  @Column({ type: 'text' })
  content: string;

  @Column({ type: 'text', nullable: true })
  excerpt: string;

  @Column({
    type: 'simple-enum',
    enum: ArticleStatus,
    default: ArticleStatus.DRAFT,
  })
  @Index()
  status: ArticleStatus;

  @Column({ name: 'rejection_feedback', type: 'text', nullable: true })
  rejectionFeedback: string;

  @Column({ name: 'author_id' })
  @Index()
  authorId: string;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'author_id' })
  author: User;

  @Column({ name: 'author_ref_id', nullable: true })
  @Index()
  authorRefId: string;

  @ManyToOne(() => Author, (author) => author.articles, { nullable: true })
  @JoinColumn({ name: 'author_ref_id' })
  authorRef: Author;

  @Column({ name: 'category_id', nullable: true })
  @Index()
  categoryId: string;

  @ManyToOne(() => Category, { nullable: true })
  @JoinColumn({ name: 'category_id' })
  category: Category;

  @ManyToMany(() => Tag, (tag) => tag.articles, { cascade: true })
  @JoinTable({ name: 'article_tags' })
  tags: Tag[];

  @Column({ type: 'simple-json', name: 'ai_metadata', nullable: true })
  aiMetadata: any;

  @Column({ default: 0 })
  @Index()
  views: number;

  @Column({ type: 'datetime', nullable: true, name: 'scheduled_for' })
  scheduledFor: Date | null;

  @Column({ default: false, name: 'is_fact_checked' })
  isFactChecked: boolean;

  @Column({ default: false, name: 'post_to_social' })
  postToSocial: boolean;

  @Column({ name: 'featured_image', nullable: true })
  featuredImage: string;

  @Column({ default: false, name: 'is_premium' })
  isPremium: boolean;

  @Column({ name: 'audio_url', nullable: true })
  audioUrl: string;

  @Column({ name: 'video_url', nullable: true })
  videoUrl: string;

  @Column({ name: 'published_at', nullable: true })
  @Index()
  publishedAt: Date;

  @Column({ type: 'simple-json', nullable: true, name: 'meta_tags' })
  metaTags: {
    focusKeyword?: string;
    description?: string;
    tags?: string[];
    ogTitle?: string;
    ogDescription?: string;
    ogImage?: string;
    twitterCard?: 'summary' | 'summary_large_image';
    canonicalUrl?: string;
  };

  @Column({ name: 'site_id', nullable: true })
  @Index()
  siteId: string;

  @ManyToOne(() => Site, { nullable: true })
  @JoinColumn({ name: 'site_id' })
  site: Site;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;

  @BeforeInsert()
  generateShortId() {
    if (!this.shortId) {
      this.shortId = 'NW-' + nanoid(8).toUpperCase();
    }
  }
}
