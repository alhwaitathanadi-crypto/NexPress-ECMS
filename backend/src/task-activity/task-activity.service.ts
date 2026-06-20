import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { TaskActivity } from './entities/task-activity.entity';
import { User } from '../users/entities/user.entity';

@Injectable()
export class TaskActivityService {
  constructor(
    @InjectRepository(TaskActivity)
    private readonly activityRepository: Repository<TaskActivity>,
  ) {}

  async log(
    taskId: string,
    user: User,
    action: string,
    oldValue?: string,
    newValue?: string,
  ): Promise<TaskActivity> {
    const activity = this.activityRepository.create({
      taskId,
      user,
      userId: user.id,
      action,
      oldValue,
      newValue,
    });
    return this.activityRepository.save(activity);
  }

  async findAll(taskId: string): Promise<TaskActivity[]> {
    return this.activityRepository.find({
      where: { taskId },
      relations: ['user'],
      order: { createdAt: 'DESC' },
    });
  }
}
