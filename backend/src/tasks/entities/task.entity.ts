import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
  OneToMany,
  Index,
} from 'typeorm';
import { TaskStatus } from '../enums/task-status.enum';
import { TaskPriority } from '../enums/task-priority.enum';
import { TaskType } from '../enums/task-type.enum';
import { User } from '../../users/entities/user.entity';
import { List } from '../../lists/entities/list.entity';
import { Article } from '../../articles/entities/article.entity';
import { TaskComment } from '../../task-comments/entities/task-comment.entity';
import { TaskAttachment } from '../../task-attachments/entities/task-attachment.entity';
import { TaskActivity } from '../../task-activity/entities/task-activity.entity';
import { Site } from '../../sites/entities/site.entity';

@Entity('tasks')
export class Task {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  title: string;

  @Column({ type: 'text', nullable: true })
  description: string;

  @Column({
    type: 'simple-enum',
    enum: TaskStatus,
    default: TaskStatus.TODO,
  })
  @Index()
  status: TaskStatus;

  @Column({
    type: 'simple-enum',
    enum: TaskPriority,
    default: TaskPriority.MEDIUM,
  })
  @Index()
  priority: TaskPriority;

  @Column({
    type: 'simple-enum',
    enum: TaskType,
    default: TaskType.GENERAL,
  })
  @Index()
  type: TaskType;

  @Column({ type: 'datetime', nullable: true, name: 'start_date' })
  startDate: Date;

  @Column({ type: 'datetime', nullable: true, name: 'due_date' })
  @Index()
  dueDate: Date;

  @Column({ type: 'float', nullable: true, name: 'estimated_hours' })
  estimatedHours: number;

  @Column({ type: 'float', nullable: true, name: 'actual_hours' })
  actualHours: number;

  @Column({ default: 0 })
  position: number;

  @Column({ type: 'simple-json', default: '[]' })
  tags: string[];

  @Column({ type: 'simple-json', default: '{}', name: 'custom_fields' })
  customFields: any;

  @Column({ name: 'assignee_id', nullable: true })
  @Index()
  assigneeId: string;

  @ManyToOne(() => User, { nullable: true })
  @JoinColumn({ name: 'assignee_id' })
  assignee: User;

  @Column({ name: 'reporter_id' })
  @Index()
  reporterId: string;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'reporter_id' })
  reporter: User;

  @Column({ name: 'list_id' })
  @Index()
  listId: string;

  @ManyToOne(() => List, (list) => list.tasks)
  @JoinColumn({ name: 'list_id' })
  list: List;

  @Column({ name: 'parent_task_id', nullable: true })
  @Index()
  parentTaskId: string;

  @ManyToOne(() => Task, (task) => task.subTasks, {
    nullable: true,
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'parent_task_id' })
  parentTask: Task;

  @OneToMany(() => Task, (task) => task.parentTask)
  subTasks: Task[];

  @Column({ name: 'article_id', nullable: true })
  @Index()
  articleId: string;

  @ManyToOne(() => Article, { nullable: true })
  @JoinColumn({ name: 'article_id' })
  article: Article;

  @OneToMany(() => TaskComment, (comment) => comment.task)
  comments: TaskComment[];

  @OneToMany(() => TaskAttachment, (attachment) => attachment.task)
  attachments: TaskAttachment[];

  @OneToMany(() => TaskActivity, (activity) => activity.task)
  activities: TaskActivity[];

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
}
