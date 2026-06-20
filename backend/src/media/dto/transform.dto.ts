import {
  IsNumber,
  IsBoolean,
  IsOptional,
  ValidateNested,
  IsInt,
  Min,
} from 'class-validator';
import { Type } from 'class-transformer';
import { ApiPropertyOptional } from '@nestjs/swagger';

class CropOptions {
  @ApiPropertyOptional()
  @IsInt()
  @Type(() => Number)
  x: number;

  @ApiPropertyOptional()
  @IsInt()
  @Type(() => Number)
  y: number;

  @ApiPropertyOptional()
  @IsInt()
  @Type(() => Number)
  width: number;

  @ApiPropertyOptional()
  @IsInt()
  @Type(() => Number)
  height: number;
}

export class TransformDto {
  @ApiPropertyOptional({ type: CropOptions })
  @IsOptional()
  @ValidateNested()
  @Type(() => CropOptions)
  crop?: CropOptions;

  @ApiPropertyOptional()
  @IsOptional()
  @IsInt()
  @Type(() => Number)
  rotate?: number = 0;

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  bw?: boolean = false;

  @ApiPropertyOptional()
  @IsOptional()
  @IsInt()
  @Min(10)
  @Type(() => Number)
  quality?: number = 80;
}
