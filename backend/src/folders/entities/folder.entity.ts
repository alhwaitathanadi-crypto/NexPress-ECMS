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
import { Space } from '../../spaces/entities/space.entity';
import { List } from '../../lists/entities/list.entity';

@Entity('folders')
export class Folder {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  name: string;

  @Column({ nullable: true })
  color: string;

  @Column({ name: 'space_id' })
  spaceId: string;

  @ManyToOne(() => Space, (space) => space.folders)
  @JoinColumn({ name: 'space_id' })
  space: Space;

  @OneToMany(() => List, (list) => list.folder)
  lists: List[];

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}
