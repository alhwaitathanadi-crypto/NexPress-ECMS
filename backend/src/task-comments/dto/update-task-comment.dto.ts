import { IsString, IsArray, IsOptional } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class UpdateTaskCommentDto {
  @ApiProperty({ example: 'Updated comment content' })
  @IsString()
  @IsOptional()
  content?: string;

  @ApiProperty({ example: ['john'], default: [] })
  @IsArray()
  @IsOptional()
  mentions?: string[];
}
