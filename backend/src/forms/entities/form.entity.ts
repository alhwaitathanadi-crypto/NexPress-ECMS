import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  OneToMany,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { FormSubmission } from './form-submission.entity';
import { Site } from '../../sites/entities/site.entity';

@Entity('forms')
export class Form {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  title: string;

  @Column({ type: 'text', nullable: true })
  description: string;

  @Column({ type: 'simple-json' })
  fields: any[]; // Array of field configurations

  @Column({ type: 'simple-json', default: '{}' })
  settings: {
    submitButtonText?: string;
    successMessage?: string;
    redirectUrl?: string;
    notificationEmail?: string;
    [key: string]: any;
  };

  @Column({ default: false })
  isPublished: boolean;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  @OneToMany(
    () => FormSubmission,
    (submission: FormSubmission) => submission.form,
  )
  submissions: FormSubmission[];

  @Column({ nullable: true })
  siteId: string;

  @ManyToOne(() => Site)
  @JoinColumn({ name: 'siteId' })
  site: Site;
}
