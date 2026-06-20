import { IsString, IsOptional, IsArray, IsInt } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class AnalyzeSEODto {
  @ApiProperty()
  @IsString()
  title: string;

  @ApiProperty()
  @IsString()
  content: string;

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  focusKeyword?: string;

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  description?: string;

  @ApiProperty({ required: false, type: [String] })
  @IsArray()
  @IsString({ each: true })
  @IsOptional()
  headings?: string[];

  @ApiProperty({ required: false })
  @IsInt()
  @IsOptional()
  linksCount?: number;

  @ApiProperty({ required: false })
  @IsInt()
  @IsOptional()
  imagesCount?: number;

  @ApiProperty({ required: false })
  @IsInt()
  @IsOptional()
  imagesWithAltCount?: number;
}
