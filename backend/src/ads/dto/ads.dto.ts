import {
  IsString,
  IsOptional,
  IsEnum,
  IsDateString,
  IsNumber,
  IsUUID,
  IsBoolean,
  IsUrl,
} from 'class-validator';
import {
  AdStatus,
  AdPlacementType,
  AdPricingModel,
  AdCreativeType,
} from '../enums/ads.enum';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateAdCampaignDto {
  @IsString()
  @ApiProperty()
  name: string;

  @IsOptional()
  @IsString()
  @ApiPropertyOptional()
  description?: string;

  @IsDateString()
  @ApiProperty()
  startDate: string;

  @IsDateString()
  @ApiProperty()
  endDate: string;

  @IsNumber()
  @IsOptional()
  @ApiPropertyOptional()
  budget?: number;
}

export class UpdateAdCampaignDto {
  @IsOptional() @IsString() name?: string;
  @IsOptional() @IsString() description?: string;
  @IsOptional() @IsEnum(AdStatus) status?: AdStatus;
  @IsOptional() @IsDateString() startDate?: string;
  @IsOptional() @IsDateString() endDate?: string;
  @IsOptional() @IsNumber() budget?: number;
  @IsOptional() @IsBoolean() isActive?: boolean;
}

export class CreateAdCreativeDto {
  @IsString()
  @ApiProperty()
  name: string;

  @IsEnum(AdCreativeType)
  @ApiProperty({ enum: AdCreativeType })
  type: AdCreativeType;

  @IsString()
  @ApiProperty()
  content: string;

  @IsOptional()
  @IsString()
  @ApiPropertyOptional()
  targetUrl?: string;

  @IsEnum(AdPlacementType)
  @ApiProperty({ enum: AdPlacementType })
  placement: AdPlacementType;

  @IsEnum(AdPricingModel)
  @ApiProperty({ enum: AdPricingModel })
  pricingModel: AdPricingModel;

  @IsNumber()
  @ApiProperty()
  pricePerUnit: number;

  @IsUUID()
  @ApiProperty()
  campaignId: string;

  @IsOptional()
  @IsNumber()
  @ApiPropertyOptional()
  priority?: number;
}
