import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { User } from '../../users/entities/user.entity';
import { MediaFolder } from './media-folder.entity';

@Entity('assets')
export class Asset {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  filename: string;

  @Column({ unique: true })
  url: string;

  @Column({ name: 'mime_type' })
  mimeType: string;

  @Column({ type: 'int' })
  size: number;

  @Column({ name: 'alt_text', nullable: true })
  altText?: string;

  @Column({ name: 'uploaded_by' })
  uploadedBy: string;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'uploaded_by' })
  uploader: User;

  @ManyToOne(() => MediaFolder, (folder) => folder.assets, {
    onDelete: 'SET NULL',
  })
  @JoinColumn({ name: 'folder_id' })
  folder: MediaFolder;

  @Column({ name: 'folder_id', nullable: true })
  folderId?: string;

  @Column('simple-array', { nullable: true })
  tags?: string[];

  @Column({ name: 'site_id', type: 'uuid' })
  siteId: string;

  @Column({ name: 'original_asset_id', type: 'uuid', nullable: true })
  originalAssetId?: string;

  @ManyToOne(() => Asset, { nullable: true })
  @JoinColumn({ name: 'original_asset_id' })
  originalAsset?: Asset;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}
