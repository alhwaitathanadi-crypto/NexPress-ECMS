import {
  Controller,
  Get,
  Post,
  Param,
  Query,
  Body,
  UseGuards,
} from '@nestjs/common';
import { AnalyticsService } from './analytics.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { RequirePermissions } from '../auth/decorators/permissions.decorator';
import { PERMISSIONS } from '../users/constants/permissions.constant';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { SiteId } from '../sites/decorators/site-id.decorator';
import { SkipAuth } from '../auth/decorators/skip-auth.decorator';
import { RealtimeService } from './realtime.service';

@ApiTags('analytics')
@Controller('analytics')
export class AnalyticsController {
  constructor(
    private readonly analyticsService: AnalyticsService,
    private readonly realtimeService: RealtimeService,
  ) {}

  @Get('overview')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @RequirePermissions(PERMISSIONS.AUDIT_LOGS_VIEW)
  @ApiOperation({ summary: 'Get high-level analytics overview' })
  getOverview(@SiteId() siteId: string) {
    return this.analyticsService.getOverview(siteId);
  }

  @Post('track/:id')
  @SkipAuth() // Allow public tracking
  @ApiOperation({ summary: 'Track article view' })
  trackView(@Param('id') id: string, @SiteId() siteId: string) {
    return this.analyticsService.trackView(id, siteId);
  }

  @Get('engagement')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @RequirePermissions(PERMISSIONS.AUDIT_LOGS_VIEW)
  @ApiOperation({ summary: 'Get article engagement (views) over time' })
  getEngagement(@SiteId() siteId: string, @Query('days') days?: number) {
    return this.analyticsService.getEngagement(
      siteId,
      days ? Number(days) : 30,
    );
  }

  @Get('growth')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @RequirePermissions(PERMISSIONS.AUDIT_LOGS_VIEW)
  @ApiOperation({ summary: 'Get subscriber growth over time' })
  getGrowth(@SiteId() siteId: string, @Query('days') days?: number) {
    return this.analyticsService.getGrowth(siteId, days ? Number(days) : 30);
  }

  @Get('categories')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @RequirePermissions(PERMISSIONS.AUDIT_LOGS_VIEW)
  @ApiOperation({ summary: 'Get article distribution by category' })
  getCategoryDistribution(@SiteId() siteId: string) {
    return this.analyticsService.getCategoryDistribution(siteId);
  }

  @Get('top-articles')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @RequirePermissions(PERMISSIONS.AUDIT_LOGS_VIEW)
  @ApiOperation({ summary: 'Get top performing articles' })
  getTopArticles(@SiteId() siteId: string, @Query('limit') limit?: number) {
    return this.analyticsService.getTopArticles(
      siteId,
      limit ? Number(limit) : 5,
    );
  }

  @Get('realtime')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @RequirePermissions(PERMISSIONS.AUDIT_LOGS_VIEW)
  @ApiOperation({ summary: 'Get active visitors now' })
  getRealtime(@SiteId() siteId: string) {
    return this.realtimeService.getActiveCount(siteId);
  }

  @Get('devices')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @RequirePermissions(PERMISSIONS.AUDIT_LOGS_VIEW)
  getDevices(@SiteId() siteId: string) {
    return this.analyticsService.getDeviceDistribution(siteId);
  }

  @Get('referrers')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @RequirePermissions(PERMISSIONS.AUDIT_LOGS_VIEW)
  getReferrers(@SiteId() siteId: string) {
    return this.analyticsService.getReferrerDistribution(siteId);
  }

  @Get('performance/:id')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @RequirePermissions(PERMISSIONS.AUDIT_LOGS_VIEW)
  getArticlePerformance(@Param('id') id: string, @SiteId() siteId: string) {
    return this.analyticsService.getArticlePerformance(id, siteId);
  }

  @Post('share/:id')
  @SkipAuth()
  trackShare(
    @Param('id') id: string,
    @SiteId() siteId: string,
    @Body('platform') platform: string,
  ) {
    return this.analyticsService.trackShare(id, siteId, platform);
  }

  @Post('engage/:id')
  @SkipAuth()
  trackEngagement(
    @Param('id') id: string,
    @SiteId() siteId: string,
    @Body()
    data: { scrollDepth?: number; readTime?: number; visitorId?: string },
  ) {
    return this.analyticsService.trackEngagement(id, siteId, data);
  }
}
