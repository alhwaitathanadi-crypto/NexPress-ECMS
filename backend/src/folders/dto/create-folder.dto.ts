import { IsString, IsOptional, IsHexColor, IsUUID } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateFolderDto {
  @ApiProperty({ example: 'Marketing' })
  @IsString()
  name: string;

  @ApiProperty({ example: '#10b981', required: false })
  @IsHexColor()
  @IsOptional()
  color?: string;

  @ApiProperty({ example: 'space-uuid' })
  @IsUUID()
  spaceId: string;
}
