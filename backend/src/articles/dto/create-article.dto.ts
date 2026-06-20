import {
  IsString,
  IsOptional,
  IsEnum,
  IsArray,
  IsDateString,
  IsBoolean,
  IsObject,
  MinLength,
  MaxLength,
  IsNotEmpty,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { ArticleStatus } from '../enums/article-status.enum';

export class CreateArticleDto {
  @ApiProperty({ description: 'The title of the article' })
  @IsString()
  @IsNotEmpty()
  @MinLength(5)
  @MaxLength(200)
  title: string;

  @ApiPropertyOptional({ description: 'The subtitle of the article' })
  @IsString()
  @IsOptional()
  @MaxLength(300)
  subtitle?: string;

  @ApiProperty({ description: 'The content of the article (HTML)' })
  @IsString()
  @IsNotEmpty()
  content: string;

  @ApiPropertyOptional({ description: 'A short excerpt of the article' })
  @IsString()
  @IsOptional()
  excerpt?: string;

  @ApiPropertyOptional({ enum: ArticleStatus, default: ArticleStatus.DRAFT })
  @IsEnum(ArticleStatus)
  @IsOptional()
  status?: ArticleStatus;

  @ApiPropertyOptional({ description: 'The ID of the category' })
  @IsString()
  @IsOptional()
  categoryId?: string;

  @ApiPropertyOptional({ description: 'List of tag IDs' })
  @IsArray()
  @IsString({ each: true })
  @IsOptional()
  tagIds?: string[];

  @ApiPropertyOptional({ description: 'Scheduled publication date' })
  @IsDateString()
  @IsOptional()
  scheduledFor?: Date;

  @ApiPropertyOptional({ description: 'Whether to post to social media' })
  @IsBoolean()
  @IsOptional()
  postToSocial?: boolean;

  @ApiPropertyOptional({ description: 'URL of the featured image' })
  @IsString()
  @IsOptional()
  featuredImage?: string;

  @ApiPropertyOptional({ description: 'Whether the article is premium' })
  @IsBoolean()
  @IsOptional()
  isPremium?: boolean;

  @ApiPropertyOptional({ description: 'SEO meta tags' })
  @IsObject()
  @IsOptional()
  metaTags?: {
    focusKeyword?: string;
    description?: string;
    tags?: string[];
  };

  @ApiPropertyOptional({
    description: 'The ID of the author reference (if any)',
  })
  @IsString()
  @IsOptional()
  authorRefId?: string;
}
