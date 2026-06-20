import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsBoolean,
  IsUrl,
  IsObject,
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateSiteDto {
  @ApiProperty({ example: 'My News Site' })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty({ example: 'mynews.com' })
  @IsString()
  @IsNotEmpty()
  domain: string;

  @ApiProperty({ example: 'https://logo.com/logo.png', required: false })
  @IsUrl()
  @IsOptional()
  logo?: string;

  @ApiProperty({ example: 'A site about news', required: false })
  @IsString()
  @IsOptional()
  description?: string;

  @ApiProperty({ example: 'ar', default: 'ar' })
  @IsString()
  @IsOptional()
  defaultLocale?: string;

  @ApiProperty({ example: { color: '#ff0000' }, required: false })
  @IsObject()
  @IsOptional()
  settings?: any;

  @ApiProperty({ example: true, default: true })
  @IsBoolean()
  @IsOptional()
  isActive?: boolean;

  @ApiProperty({ example: 'news.mybrand.com', required: false })
  @IsString()
  @IsOptional()
  customDomain?: string;
}
