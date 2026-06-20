import { Controller, Get, UseGuards, Query } from '@nestjs/common';
import { ArticlesService } from './articles.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { RequirePermissions } from '../auth/decorators/permissions.decorator';
import { PERMISSIONS } from '../users/constants/permissions.constant';
import { GetUser } from '../auth/decorators/get-user.decorator';
import { User } from '../users/entities/user.entity';

@Controller('articles/stats')
@UseGuards(JwtAuthGuard, RolesGuard)
export class ArticlesStatsController {
  constructor(private readonly articlesService: ArticlesService) {}

  @Get()
  @RequirePermissions(PERMISSIONS.AUDIT_LOGS_VIEW)
  async getStats(@GetUser() user: User) {
    const siteId = user.role?.name === 'ADMIN' ? undefined : user.siteId;
    return this.articlesService.getStats(siteId);
  }

  @Get('top')
  @RequirePermissions(PERMISSIONS.AUDIT_LOGS_VIEW)
  async getTopArticles(@GetUser() user: User, @Query('limit') limit?: number) {
    const siteId = user.role?.name === 'ADMIN' ? undefined : user.siteId;
    return this.articlesService.getTopArticles(siteId, limit);
  }

  @Get('charts')
  @RequirePermissions(PERMISSIONS.AUDIT_LOGS_VIEW)
  async getChartData(@GetUser() user: User) {
    const siteId = user.role?.name === 'ADMIN' ? undefined : user.siteId;
    return this.articlesService.getChartData(siteId);
  }

  @Get('heatmap')
  @RequirePermissions(PERMISSIONS.AUDIT_LOGS_VIEW)
  async getHeatmap(@GetUser() user: User) {
    const siteId = user.role?.name === 'ADMIN' ? undefined : user.siteId;
    return this.articlesService.getHeatmapData(siteId);
  }

  @Get('productivity')
  @RequirePermissions(PERMISSIONS.AUDIT_LOGS_VIEW)
  async getProductivity(@GetUser() user: User) {
    const siteId = user.role?.name === 'ADMIN' ? undefined : user.siteId;
    return this.articlesService.getEditorProductivity(siteId);
  }

  @Get('seo-insights')
  @RequirePermissions(PERMISSIONS.SEO_OPTIMIZE)
  async getSEOInsights(@GetUser() user: User) {
    const siteId = user.role?.name === 'ADMIN' ? undefined : user.siteId;
    return this.articlesService.getSEOInsights(siteId);
  }

  @Get('engagement-hours')
  @RequirePermissions(PERMISSIONS.AUDIT_LOGS_VIEW)
  async getEngagementByHour(@GetUser() user: User) {
    const siteId = user.role?.name === 'ADMIN' ? undefined : user.siteId;
    return this.articlesService.getEngagementByHour(siteId);
  }
}
