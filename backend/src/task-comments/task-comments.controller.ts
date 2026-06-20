import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
} from '@nestjs/common';
import { TaskCommentsService } from './task-comments.service';
import { CreateTaskCommentDto } from './dto/create-task-comment.dto';
import { UpdateTaskCommentDto } from './dto/update-task-comment.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { GetUser } from '../auth/decorators/get-user.decorator';
import { User } from '../users/entities/user.entity';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';

@ApiTags('Task Comments')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller()
export class TaskCommentsController {
  constructor(private readonly commentsService: TaskCommentsService) {}

  @Get('tasks/:taskId/comments')
  @ApiOperation({ summary: 'List comments for a task' })
  findAll(@Param('taskId') taskId: string) {
    return this.commentsService.findAll(taskId);
  }

  @Post('tasks/:taskId/comments')
  @ApiOperation({ summary: 'Add a comment to a task' })
  create(
    @Param('taskId') taskId: string,
    @Body() createDto: CreateTaskCommentDto,
    @GetUser() user: User,
  ) {
    return this.commentsService.create(taskId, createDto, user);
  }

  @Patch('comments/:id')
  @ApiOperation({ summary: 'Edit a comment' })
  update(
    @Param('id') id: string,
    @Body() updateDto: UpdateTaskCommentDto,
    @GetUser() user: User,
  ) {
    return this.commentsService.update(id, updateDto, user);
  }

  @Delete('comments/:id')
  @ApiOperation({ summary: 'Delete a comment' })
  remove(@Param('id') id: string, @GetUser() user: User) {
    return this.commentsService.remove(id, user);
  }
}
