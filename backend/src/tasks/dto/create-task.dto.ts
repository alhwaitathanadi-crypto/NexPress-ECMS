import {
  IsString,
  IsOptional,
  IsEnum,
  IsUUID,
  IsDateString,
  IsNumber,
  IsArray,
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { TaskStatus } from '../enums/task-status.enum';
import { TaskPriority } from '../enums/task-priority.enum';
import { TaskType } from '../enums/task-type.enum';

export class CreateTaskDto {
  @ApiProperty({ example: 'Write AI article' })
  @IsString()
  title: string;

  @ApiProperty({ example: 'Detailed description...', required: false })
  @IsString()
  @IsOptional()
  description?: string;

  @ApiProperty({ enum: TaskStatus, default: TaskStatus.TODO })
  @IsEnum(TaskStatus)
  @IsOptional()
  status?: TaskStatus;

  @ApiProperty({ enum: TaskPriority, default: TaskPriority.MEDIUM })
  @IsEnum(TaskPriority)
  @IsOptional()
  priority?: TaskPriority;

  @ApiProperty({ enum: TaskType, default: TaskType.GENERAL })
  @IsEnum(TaskType)
  @IsOptional()
  type?: TaskType;

  @ApiProperty({ example: '2026-03-20T10:00:00Z', required: false })
  @IsDateString()
  @IsOptional()
  startDate?: Date;

  @ApiProperty({ example: '2026-03-25T10:00:00Z', required: false })
  @IsDateString()
  @IsOptional()
  dueDate?: Date;

  @ApiProperty({ example: 4.5, required: false })
  @IsNumber()
  @IsOptional()
  estimatedHours?: number;

  @ApiProperty({ example: 0, required: false })
  @IsNumber()
  @IsOptional()
  position?: number;

  @ApiProperty({ example: ['AI', 'Tech'], default: [] })
  @IsArray()
  @IsOptional()
  tags?: string[];

  @ApiProperty({ example: {}, default: {} })
  @IsOptional()
  customFields?: any;

  @ApiProperty({ example: 'user-uuid', required: false })
  @IsUUID()
  @IsOptional()
  assigneeId?: string;

  @ApiProperty({ example: 'list-uuid' })
  @IsUUID()
  listId: string;

  @ApiProperty({ example: 'parent-task-uuid', required: false })
  @IsUUID()
  @IsOptional()
  parentTaskId?: string;

  @ApiProperty({ example: 'article-uuid', required: false })
  @IsUUID()
  @IsOptional()
  articleId?: string;
}
