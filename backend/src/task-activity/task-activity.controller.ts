import { Controller, Get, Param, UseGuards } from '@nestjs/common';
import { TaskActivityService } from './task-activity.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';

@ApiTags('Task Activity')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('tasks/:taskId/activity')
export class TaskActivityController {
  constructor(private readonly activityService: TaskActivityService) {}

  @Get()
  @ApiOperation({ summary: 'Get activity log for a task' })
  findAll(@Param('taskId') taskId: string) {
    return this.activityService.findAll(taskId);
  }
}
