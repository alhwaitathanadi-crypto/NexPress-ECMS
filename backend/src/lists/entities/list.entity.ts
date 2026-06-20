import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
  OneToMany,
} from 'typeorm';
import { Folder } from '../../folders/entities/folder.entity';
import { Task } from '../../tasks/entities/task.entity';

@Entity('lists')
export class List {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  name: string;

  @Column({ nullable: true })
  color: string;

  @Column({ default: 0 })
  position: number;

  @Column({ name: 'folder_id' })
  folderId: string;

  @ManyToOne(() => Folder, (folder) => folder.lists)
  @JoinColumn({ name: 'folder_id' })
  folder: Folder;

  @OneToMany(() => Task, (task) => task.list)
  tasks: Task[];

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}
