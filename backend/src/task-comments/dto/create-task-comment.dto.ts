import { IsString, IsArray, IsOptional } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateTaskCommentDto {
  @ApiProperty({ example: 'Great progress on this article! @john' })
  @IsString()
  content: string;

  @ApiProperty({ example: ['john'], default: [] })
  @IsArray()
  @IsOptional()
  mentions?: string[];
}
