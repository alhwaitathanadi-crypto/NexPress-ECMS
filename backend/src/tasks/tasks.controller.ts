import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  UseGuards,
  Req,
} from '@nestjs/common';
import type { Request } from 'express';
import { TasksService } from './tasks.service';
import { CreateTaskDto } from './dto/create-task.dto';
import { UpdateTaskDto } from './dto/update-task.dto';
import { TaskQueryDto } from './dto/task-query.dto';
import { ReorderTasksDto } from './dto/reorder-tasks.dto';
import { TaskStatus } from './enums/task-status.enum';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { GetUser } from '../auth/decorators/get-user.decorator';
import { User } from '../users/entities/user.entity';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { RequirePermissions } from '../auth/decorators/permissions.decorator';
import { PERMISSIONS } from '../users/constants/permissions.constant';
import { SiteId } from '../auth/decorators/site-id.decorator';

@ApiTags('Tasks')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('tasks')
export class TasksController {
  constructor(private readonly tasksService: TasksService) {}

  @Get()
  @RequirePermissions(PERMISSIONS.TASKS_READ)
  @ApiOperation({ summary: 'List tasks with filters' })
  findAll(@Query() query: TaskQueryDto, @SiteId() siteId: string) {
    return this.tasksService.findAll(query, siteId);
  }

  @Post()
  @RequirePermissions(PERMISSIONS.TASKS_CREATE)
  @ApiOperation({ summary: 'Create a new task' })
  create(
    @Body() createTaskDto: CreateTaskDto,
    @GetUser() user: User,
    @SiteId() siteId: string,
    @Req() req: Request,
  ) {
    return this.tasksService.create(createTaskDto, user, siteId, req.ip, req.headers['user-agent']);
  }

  @Post('reorder')
  @RequirePermissions(PERMISSIONS.TASKS_UPDATE)
  @ApiOperation({ summary: 'Bulk position update for Kanban reordering' })
  reorder(@Body() reorderTasksDto: ReorderTasksDto, @SiteId() siteId: string) {
    return this.tasksService.reorder(reorderTasksDto, siteId);
  }

  @Get(':id')
  @RequirePermissions(PERMISSIONS.TASKS_READ)
  @ApiOperation({ summary: 'Get task details' })
  findOne(@Param('id') id: string, @SiteId() siteId: string) {
    return this.tasksService.findOne(id, siteId);
  }

  @Patch(':id')
  @RequirePermissions(PERMISSIONS.TASKS_UPDATE)
  @ApiOperation({ summary: 'Update a task' })
  update(
    @Param('id') id: string,
    @Body() updateTaskDto: UpdateTaskDto,
    @GetUser() user: User,
    @SiteId() siteId: string,
    @Req() req: Request,
  ) {
    return this.tasksService.update(id, updateTaskDto, user, siteId, req.ip, req.headers['user-agent']);
  }

  @Delete(':id')
  @RequirePermissions(PERMISSIONS.TASKS_DELETE)
  @ApiOperation({ summary: 'Delete a task' })
  remove(
    @Param('id') id: string,
    @SiteId() siteId: string,
    @GetUser() user: User,
    @Req() req: Request,
  ) {
    return this.tasksService.remove(id, siteId, user, req.ip, req.headers['user-agent']);
  }

  @Patch(':id/status')
  @RequirePermissions(PERMISSIONS.TASKS_UPDATE)
  @ApiOperation({ summary: 'Update task status only' })
  updateStatus(
    @Param('id') id: string,
    @Body('status') status: TaskStatus,
    @GetUser() user: User,
    @SiteId() siteId: string,
    @Req() req: Request,
  ) {
    return this.tasksService.updateStatus(id, status, user, siteId, req.ip, req.headers['user-agent']);
  }

  @Get(':id/subtasks')
  @RequirePermissions(PERMISSIONS.TASKS_READ)
  @ApiOperation({ summary: 'List sub-tasks of a task' })
  findSubtasks(@Param('id') id: string, @SiteId() siteId: string) {
    return this.tasksService.findSubtasks(id, siteId);
  }

  @Patch('bulk/status')
  @RequirePermissions(PERMISSIONS.TASKS_UPDATE)
  @ApiOperation({ summary: 'Bulk status update' })
  bulkUpdateStatus(
    @Body() bulkDto: { ids: string[]; status: TaskStatus },
    @GetUser() user: User,
    @SiteId() siteId: string,
  ) {
    return this.tasksService.bulkUpdateStatus(
      bulkDto.ids,
      bulkDto.status,
      user,
      siteId,
    );
  }

  @Post('bulk/delete') // Using POST for delete because of body
  @RequirePermissions(PERMISSIONS.TASKS_DELETE)
  @ApiOperation({ summary: 'Bulk delete tasks' })
  bulkDelete(@Body() bulkDto: { ids: string[] }, @SiteId() siteId: string) {
    return this.tasksService.bulkDelete(bulkDto.ids, siteId);
  }
}
