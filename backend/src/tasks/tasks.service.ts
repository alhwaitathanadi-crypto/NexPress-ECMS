import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Like, In } from 'typeorm';
import { Task } from './entities/task.entity';
import { CreateTaskDto } from './dto/create-task.dto';
import { UpdateTaskDto } from './dto/update-task.dto';
import { TaskQueryDto } from './dto/task-query.dto';
import { ReorderTasksDto } from './dto/reorder-tasks.dto';
import { TaskStatus } from './enums/task-status.enum';
import { User } from '../users/entities/user.entity';
import { TaskActivityService } from '../task-activity/task-activity.service';
import { NotificationsService } from '../notifications/notifications.service';
import { NotificationType } from '../notifications/entities/notification.entity';
import { NotificationsGateway } from '../notifications/notifications.gateway';
import { AuditService } from '../audit/audit.service';

@Injectable()
export class TasksService {
  constructor(
    @InjectRepository(Task)
    private readonly tasksRepository: Repository<Task>,
    private readonly activityService: TaskActivityService,
    private readonly notificationsService: NotificationsService,
    private readonly notificationsGateway: NotificationsGateway,
    private readonly auditService: AuditService,
  ) {}

  async findAll(query: TaskQueryDto, siteId: string): Promise<Task[]> {
    const {
      status,
      priority,
      assigneeId,
      type,
      listId,
      search,
      articleId,
      limit = 20,
      page = 1,
    } = query;
    const where: any = { siteId };
    const skip = (page - 1) * limit;

    if (status) {
      where.status = Array.isArray(status) ? In(status) : status;
    }
    if (priority) {
      where.priority = Array.isArray(priority) ? In(priority) : priority;
    }
    if (assigneeId) where.assigneeId = assigneeId;
    if (type) where.type = type;
    if (listId) where.listId = listId;
    if (articleId) where.articleId = articleId;
    if (search) {
      where.title = Like(`%${search}%`);
    }

    return this.tasksRepository.find({
      where,
      relations: ['assignee', 'reporter', 'list', 'article'],
      order: { position: 'ASC', createdAt: 'DESC' },
      take: limit,
      skip,
    });
  }

  async findOne(id: string, siteId: string): Promise<Task> {
    const task = await this.tasksRepository.findOne({
      where: { id, siteId },
      relations: [
        'assignee',
        'reporter',
        'list',
        'article',
        'parentTask',
        'subTasks',
        'comments',
        'comments.user',
        'attachments',
        'activities',
      ],
    });
    if (!task) {
      throw new NotFoundException(`Task with ID ${id} not found`);
    }
    return task;
  }

  async create(
    createTaskDto: CreateTaskDto,
    reporter: User,
    siteId: string,
    ipAddress?: string,
    userAgent?: string,
  ): Promise<Task> {
    // If position not provided, put at the end of the list
    if (createTaskDto.position === undefined) {
      const count = await this.tasksRepository.count({
        where: { listId: createTaskDto.listId, siteId },
      });
      createTaskDto.position = count;
    }

    const task = this.tasksRepository.create({
      ...createTaskDto,
      reporter,
      reporterId: reporter.id,
      siteId,
    });
    const savedTask = await this.tasksRepository.save(task);
    await this.activityService.log(savedTask.id, reporter, 'CREATED_TASK');
    
    await this.auditService.log({
      action: 'TASK_CREATED',
      entityType: 'Task',
      entityId: savedTask.id,
      userId: reporter.id,
      role: reporter.role?.name,
      ipAddress,
      userAgent,
      details: { title: savedTask.title, siteId },
    });

    return savedTask;
  }

  async update(
    id: string,
    updateTaskDto: UpdateTaskDto,
    user: User,
    siteId: string,
    ipAddress?: string,
    userAgent?: string,
  ): Promise<Task> {
    const task = await this.findOne(id, siteId);
    const oldStatus = task.status;
    const oldAssigneeId = task.assigneeId;

    this.tasksRepository.merge(task, updateTaskDto);
    const updatedTask = await this.tasksRepository.save(task);

    if (updateTaskDto.status && updateTaskDto.status !== oldStatus) {
      await this.activityService.log(
        updatedTask.id,
        user,
        'STATUS_CHANGED',
        oldStatus,
        updateTaskDto.status,
      );
    }
    if (
      updateTaskDto.assigneeId &&
      updateTaskDto.assigneeId !== oldAssigneeId
    ) {
      await this.activityService.log(
        updatedTask.id,
        user,
        'ASSIGNEE_CHANGED',
        oldAssigneeId,
        updateTaskDto.assigneeId,
      );

      // Persistent and Push Notification
      const assignee = await this.tasksRepository.manager.findOne(User, {
        where: { id: updateTaskDto.assigneeId },
      });
      if (assignee) {
        await this.notificationsService.create(
          assignee,
          `تم تكليفك بمهمة جديدة: ${updatedTask.title}`,
          NotificationType.TASK_ASSIGNED,
          updatedTask.articleId,
        );
      }
    }

    // Notify participants about general update
    const participants = [
      updatedTask.assigneeId,
      updatedTask.reporterId,
    ].filter((id) => id && id !== user.id);
    this.notificationsGateway.emitToTaskParticipants(
      participants,
      'task_updated',
      updatedTask,
    );

    await this.auditService.log({
      action: 'TASK_UPDATED',
      entityType: 'Task',
      entityId: updatedTask.id,
      userId: user.id,
      role: user.role?.name,
      ipAddress,
      userAgent,
      details: { siteId, changes: updateTaskDto },
    });

    return updatedTask;
  }

  async updateStatus(
    id: string,
    status: TaskStatus,
    user: User,
    siteId: string,
    ipAddress?: string,
    userAgent?: string,
  ): Promise<Task> {
    const task = await this.findOne(id, siteId);
    const oldStatus = task.status;
    task.status = status;
    const updatedTask = await this.tasksRepository.save(task);
    await this.activityService.log(
      updatedTask.id,
      user,
      'STATUS_CHANGED',
      oldStatus,
      status,
    );

    // Notify participants
    const participants = [
      updatedTask.assigneeId,
      updatedTask.reporterId,
    ].filter((id) => id && id !== user.id);
    for (const participantId of participants) {
      const p = await this.tasksRepository.manager.findOne(User, {
        where: { id: participantId },
      });
      if (p) {
        await this.notificationsService.create(
          p,
          `تحديث في حالة المهمة "${updatedTask.title}": ${status}`,
          NotificationType.TASK_STATUS,
          updatedTask.articleId,
        );
      }
    }

    await this.auditService.log({
      action: 'TASK_STATUS_CHANGED',
      entityType: 'Task',
      entityId: updatedTask.id,
      userId: user.id,
      role: user.role?.name,
      ipAddress,
      userAgent,
      details: { siteId, oldStatus, newStatus: status },
    });

    return updatedTask;
  }

  async remove(
    id: string,
    siteId: string,
    user: User,
    ipAddress?: string,
    userAgent?: string,
  ): Promise<void> {
    const task = await this.findOne(id, siteId);
    await this.tasksRepository.remove(task);

    await this.auditService.log({
      action: 'TASK_DELETED',
      entityType: 'Task',
      entityId: id,
      userId: user.id,
      role: user.role?.name,
      ipAddress,
      userAgent,
      details: { siteId, title: task.title },
    });
  }

  async reorder(reorderTasksDto: ReorderTasksDto, siteId: string): Promise<void> {
    const promises = reorderTasksDto.tasks.map((t) =>
      this.tasksRepository.update({ id: t.id, siteId }, {
        position: t.position,
        ...(t.listId && { listId: t.listId }),
      }),
    );
    await Promise.all(promises);
  }

  async findSubtasks(id: string, siteId: string): Promise<Task[]> {
    return this.tasksRepository.find({
      where: { parentTaskId: id, siteId },
      relations: ['assignee'],
      order: { position: 'ASC' },
    });
  }

  async bulkUpdateStatus(
    ids: string[],
    status: TaskStatus,
    user: User,
    siteId: string,
  ): Promise<void> {
    await this.tasksRepository.update({ id: In(ids), siteId }, { status });
    for (const id of ids) {
      this.activityService
        .log(id, user, 'STATUS_CHANGED', 'BULK_UPDATE', status)
        .catch((e) => console.error(e));
    }
  }

  async bulkDelete(ids: string[], siteId: string): Promise<void> {
    await this.tasksRepository.delete({ id: In(ids), siteId });
  }
}
