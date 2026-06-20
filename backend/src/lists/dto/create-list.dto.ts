import {
  IsString,
  IsOptional,
  IsHexColor,
  IsUUID,
  IsNumber,
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateListDto {
  @ApiProperty({ example: 'To Do' })
  @IsString()
  name: string;

  @ApiProperty({ example: '#6366f1', required: false })
  @IsHexColor()
  @IsOptional()
  color?: string;

  @ApiProperty({ example: 0, required: false })
  @IsNumber()
  @IsOptional()
  position?: number;

  @ApiProperty({ example: 'folder-uuid' })
  @IsUUID()
  folderId: string;
}
