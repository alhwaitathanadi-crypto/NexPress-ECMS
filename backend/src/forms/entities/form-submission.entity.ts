import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { Form } from './form.entity';

@Entity('form_submissions')
export class FormSubmission {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  formId: string;

  @ManyToOne(() => Form, (form) => form.submissions, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'formId' })
  form: Form;

  @Column({ type: 'simple-json' })
  data: any; // Raw submission data (fieldId -> value)

  @Column({ type: 'simple-json', nullable: true })
  metadata: {
    ip?: string;
    userAgent?: string;
    referer?: string;
    [key: string]: any;
  };

  @Column({ default: 'unread' })
  status: 'unread' | 'read' | 'archived';

  @CreateDateColumn()
  createdAt: Date;
}
