import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
  Query,
  Req,
  UseInterceptors,
} from '@nestjs/common';
import { AdsService } from './ads.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { RequirePermissions } from '../auth/decorators/permissions.decorator';
import { PERMISSIONS } from '../users/constants/permissions.constant';
import { SiteId } from '../sites/decorators/site-id.decorator';
import { TenantInterceptor } from '../sites/interceptors/tenant.interceptor';
import { AdPlacementType } from './enums/ads.enum';
import {
  CreateAdCampaignDto,
  UpdateAdCampaignDto,
  CreateAdCreativeDto,
} from './dto/ads.dto';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { SkipAuth } from '../auth/decorators/skip-auth.decorator';

@ApiTags('ads')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@UseInterceptors(TenantInterceptor)
@Controller('ads')
export class AdsController {
  constructor(private readonly adsService: AdsService) {}

  @Post('campaigns')
  @RequirePermissions(PERMISSIONS.ARTICLES_CREATE) // Placeholder for ADS_CREATE
  @ApiOperation({ summary: 'Create a new ad campaign' })
  createCampaign(@Body() dto: CreateAdCampaignDto, @SiteId() siteId: string) {
    return this.adsService.createCampaign(dto, siteId);
  }

  @Get('campaigns')
  @RequirePermissions(PERMISSIONS.ARTICLES_VIEW) // Placeholder for ADS_VIEW
  @ApiOperation({ summary: 'Get all ad campaigns for the site' })
  getCampaigns(@SiteId() siteId: string) {
    return this.adsService.getCampaigns(siteId);
  }

  @Patch('campaigns/:id')
  @RequirePermissions(PERMISSIONS.ARTICLES_EDIT_ANY)
  @ApiOperation({ summary: 'Update an ad campaign' })
  updateCampaign(
    @Param('id') id: string,
    @Body() dto: UpdateAdCampaignDto,
    @SiteId() siteId: string,
  ) {
    return this.adsService.updateCampaign(id, dto, siteId);
  }

  @Post('creatives')
  @RequirePermissions(PERMISSIONS.ARTICLES_CREATE)
  @ApiOperation({ summary: 'Create a new ad creative' })
  createCreative(@Body() dto: CreateAdCreativeDto, @SiteId() siteId: string) {
    return this.adsService.createCreative(dto, siteId);
  }

  @Get('creatives')
  @RequirePermissions(PERMISSIONS.ARTICLES_VIEW)
  @ApiOperation({ summary: 'Get all ad creatives for the site' })
  getCreatives(@SiteId() siteId: string) {
    return this.adsService.getCreatives(siteId);
  }

  @Get('stats')
  @RequirePermissions(PERMISSIONS.ARTICLES_VIEW)
  @ApiOperation({ summary: 'Get advertising dashboard statistics' })
  getStats(@SiteId() siteId: string) {
    return this.adsService.getStatsOverview(siteId);
  }

  // PUBLIC AD DELIVERY ENDPOINTS
  @Get('delivery/:placement')
  @SkipAuth()
  @ApiOperation({
    summary: 'Get an active ad for a specific placement (Public)',
  })
  getAd(
    @Param('placement') placement: AdPlacementType,
    @SiteId() siteId: string,
  ) {
    return this.adsService.getAdForPlacement(siteId, placement);
  }

  @Post('track/click/:id')
  @SkipAuth()
  @ApiOperation({ summary: 'Record a click event for an ad (Public)' })
  trackClick(@Param('id') id: string, @SiteId() siteId: string) {
    return this.adsService.trackClick(id, siteId);
  }
}
