import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { User } from '../../users/entities/user.entity';

export enum NotificationType {
  ARTICLE_STATUS = 'article_status',
  ARTICLE_COMMENT = 'article_comment',
  TASK_ASSIGNED = 'task_assigned',
  TASK_STATUS = 'task_status',
  SYSTEM_ALERT = 'system_alert',
  MENTION = 'mention',
}

@Entity('notifications')
export class Notification {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  userId: string;

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'userId' })
  user: User;

  @Column({
    type: 'simple-enum',
    enum: NotificationType,
    default: NotificationType.SYSTEM_ALERT,
  })
  type: NotificationType;

  @Column({ nullable: true })
  title: string;

  @Column('text', { nullable: true })
  message: string;

  @Column({ nullable: true })
  link: string;

  @Column({ nullable: true })
  relatedArticleId: string;

  @Column({ type: 'simple-json', nullable: true })
  metadata: any;

  @Column({ default: false })
  read: boolean;

  @Column({
    type: 'simple-enum',
    enum: ['low', 'normal', 'high', 'urgent'],
    default: 'normal',
  })
  priority: string;

  @CreateDateColumn()
  createdAt: Date;
}
