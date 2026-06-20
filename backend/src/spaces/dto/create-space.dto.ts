import { IsString, IsOptional, IsHexColor } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateSpaceDto {
  @ApiProperty({ example: 'Editorial' })
  @IsString()
  name: string;

  @ApiProperty({
    example: 'Tasks related to content creation',
    required: false,
  })
  @IsString()
  @IsOptional()
  description?: string;

  @ApiProperty({ example: '#3b82f6', required: false })
  @IsHexColor()
  @IsOptional()
  color?: string;

  @ApiProperty({ example: 'layout', required: false })
  @IsString()
  @IsOptional()
  icon?: string;
}
