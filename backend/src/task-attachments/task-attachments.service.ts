import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { TaskAttachment } from './entities/task-attachment.entity';
import { User } from '../users/entities/user.entity';
import * as fs from 'fs';
import { join } from 'path';

@Injectable()
export class TaskAttachmentsService {
  constructor(
    @InjectRepository(TaskAttachment)
    private readonly attachmentsRepository: Repository<TaskAttachment>,
  ) {}

  async create(
    taskId: string,
    file: Express.Multer.File,
    user: User,
  ): Promise<TaskAttachment> {
    const attachment = this.attachmentsRepository.create({
      taskId,
      filename: file.originalname,
      url: `/uploads/tasks/${file.filename}`,
      mimeType: file.mimetype,
      fileSize: file.size,
      uploadedBy: user,
      uploadedById: user.id,
    });
    return this.attachmentsRepository.save(attachment);
  }

  async findAll(taskId: string): Promise<TaskAttachment[]> {
    return this.attachmentsRepository.find({
      where: { taskId },
      relations: ['uploadedBy'],
    });
  }

  async findOne(id: string): Promise<TaskAttachment> {
    const attachment = await this.attachmentsRepository.findOne({
      where: { id },
    });
    if (!attachment) {
      throw new NotFoundException(`Attachment with ID ${id} not found`);
    }
    return attachment;
  }

  async remove(id: string): Promise<void> {
    const attachment = await this.findOne(id);

    // Delete physical file
    const filename = attachment.url.split('/').pop();
    if (filename) {
      const filePath = join(process.cwd(), 'uploads', 'tasks', filename);
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }
    }

    await this.attachmentsRepository.remove(attachment);
  }
}
