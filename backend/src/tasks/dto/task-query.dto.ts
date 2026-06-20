import {
  IsOptional,
  IsEnum,
  IsUUID,
  IsString,
  IsArray,
  IsInt,
  Min,
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import { TaskStatus } from '../enums/task-status.enum';
import { TaskPriority } from '../enums/task-priority.enum';
import { TaskType } from '../enums/task-type.enum';

export class TaskQueryDto {
  @ApiProperty({ enum: TaskStatus, required: false, isArray: true })
  @IsOptional()
  @Transform(({ value }) =>
    typeof value === 'string' ? value.split(',') : value,
  )
  @IsEnum(TaskStatus, { each: true })
  status?: TaskStatus | TaskStatus[];

  @ApiProperty({ enum: TaskPriority, required: false, isArray: true })
  @IsOptional()
  @Transform(({ value }) =>
    typeof value === 'string' ? value.split(',') : value,
  )
  @IsEnum(TaskPriority, { each: true })
  priority?: TaskPriority | TaskPriority[];

  @ApiProperty({ example: 'user-uuid', required: false })
  @IsUUID()
  @IsOptional()
  assigneeId?: string;

  @ApiProperty({ enum: TaskType, required: false })
  @IsEnum(TaskType)
  @IsOptional()
  type?: TaskType;

  @ApiProperty({ example: 'list-uuid', required: false })
  @IsUUID()
  @IsOptional()
  listId?: string;

  @ApiProperty({ example: 'search term', required: false })
  @IsString()
  @IsOptional()
  search?: string;

  @ApiProperty({ example: 'article-uuid', required: false })
  @IsUUID()
  @IsOptional()
  articleId?: string;

  @ApiProperty({ example: 10, required: false })
  @IsInt()
  @Min(1)
  @IsOptional()
  @Type(() => Number)
  limit?: number;

  @ApiProperty({ example: 1, required: false })
  @IsInt()
  @Min(1)
  @IsOptional()
  @Type(() => Number)
  page?: number;
}
