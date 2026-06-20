import { IsNumber, IsOptional, IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CropDto {
  @ApiProperty({ example: 0 })
  @IsNumber()
  x: number;

  @ApiProperty({ example: 0 })
  @IsNumber()
  y: number;

  @ApiProperty({ example: 800 })
  @IsNumber()
  width: number;

  @ApiProperty({ example: 600 })
  @IsNumber()
  height: number;

  @ApiProperty({ example: 400, required: false })
  @IsNumber()
  @IsOptional()
  targetWidth?: number;

  @ApiProperty({ example: 300, required: false })
  @IsNumber()
  @IsOptional()
  targetHeight?: number;
}
