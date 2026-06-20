import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  Index,
} from 'typeorm';

@Entity('public_comments')
export class PublicComment {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  @Index()
  articleId: string;

  @Column()
  authorName: string;

  @Column()
  authorEmail: string;

  @Column({ type: 'text' })
  content: string;

  @Column({ nullable: true })
  parentId: string;

  @Column({ default: false })
  isApproved: boolean;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;
}
