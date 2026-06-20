import {
  IsArray,
  IsUUID,
  IsNumber,
  ValidateNested,
  IsOptional,
} from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';

class TaskPositionDto {
  @ApiProperty()
  @IsUUID()
  id: string;

  @ApiProperty()
  @IsNumber()
  position: number;

  @ApiProperty({ required: false })
  @IsUUID()
  @IsOptional()
  listId?: string;
}

export class ReorderTasksDto {
  @ApiProperty({ type: [TaskPositionDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => TaskPositionDto)
  tasks: TaskPositionDto[];
}
