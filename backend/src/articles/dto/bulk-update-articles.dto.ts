import { IsArray, IsEnum, IsOptional, IsString, IsUUID } from 'class-validator';
import { ArticleStatus } from '../enums/article-status.enum';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class BulkUpdateArticlesDto {
  @IsArray()
  @IsUUID('all', { each: true })
  ids: string[];

  @IsOptional()
  @IsEnum(ArticleStatus)
  @ApiPropertyOptional({ enum: ArticleStatus })
  status?: ArticleStatus;

  @IsOptional()
  @IsUUID()
  @ApiPropertyOptional()
  categoryId?: string;

  @IsOptional()
  @IsUUID()
  @ApiPropertyOptional()
  authorRefId?: string;
}
