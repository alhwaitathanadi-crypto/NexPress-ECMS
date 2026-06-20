import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { TaskComment } from './entities/task-comment.entity';
import { CreateTaskCommentDto } from './dto/create-task-comment.dto';
import { UpdateTaskCommentDto } from './dto/update-task-comment.dto';
import { User } from '../users/entities/user.entity';
import { TaskActivityService } from '../task-activity/task-activity.service';

@Injectable()
export class TaskCommentsService {
  constructor(
    @InjectRepository(TaskComment)
    private readonly commentsRepository: Repository<TaskComment>,
    private readonly activityService: TaskActivityService,
  ) {}

  async findAll(taskId: string): Promise<TaskComment[]> {
    return this.commentsRepository.find({
      where: { taskId },
      relations: ['user'],
      order: { createdAt: 'ASC' },
    });
  }

  async create(
    taskId: string,
    createDto: CreateTaskCommentDto,
    user: User,
  ): Promise<TaskComment> {
    const comment = this.commentsRepository.create({
      ...createDto,
      taskId,
      user,
      userId: user.id,
    });
    const savedComment = await this.commentsRepository.save(comment);
    await this.activityService.log(taskId, user, 'ADDED_COMMENT');
    return savedComment;
  }

  async findOne(id: string): Promise<TaskComment> {
    const comment = await this.commentsRepository.findOne({
      where: { id },
      relations: ['user'],
    });
    if (!comment) {
      throw new NotFoundException(`Comment with ID ${id} not found`);
    }
    return comment;
  }

  async update(
    id: string,
    updateDto: UpdateTaskCommentDto,
    user: User,
  ): Promise<TaskComment> {
    const comment = await this.findOne(id);
    if (comment.userId !== user.id) {
      throw new ForbiddenException('You can only edit your own comments');
    }
    this.commentsRepository.merge(comment, updateDto);
    return this.commentsRepository.save(comment);
  }

  async remove(id: string, user: User): Promise<void> {
    const comment = await this.findOne(id);
    if (comment.userId !== user.id) {
      throw new ForbiddenException('You can only delete your own comments');
    }
    await this.commentsRepository.remove(comment);
  }
}
