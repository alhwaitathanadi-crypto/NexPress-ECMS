import { Controller, Get, Post, Body, Query, UseGuards } from '@nestjs/common';
import { SearchService } from './search.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { SkipAuth } from '../auth/decorators/skip-auth.decorator';
import { SiteId } from '../sites/decorators/site-id.decorator';

@Controller('search')
@UseGuards(JwtAuthGuard)
export class SearchController {
  constructor(private readonly searchService: SearchService) {}

  @Get()
  async unifiedSearch(
    @Query('q') q: string,
    @Query('startDate') startDate: string,
    @Query('endDate') endDate: string,
    @SiteId() siteId: string,
  ) {
    return this.searchService.unifiedSearch(
      q,
      siteId,
      startDate,
      endDate,
      false,
    );
  }

  @SkipAuth()
  @Get('public')
  async publicSearch(@Query('q') q: string, @SiteId() siteId: string) {
    return this.searchService.unifiedSearch(
      q,
      siteId,
      undefined,
      undefined,
      true,
    );
  }

  @SkipAuth()
  @Get('trending')
  async getTrending(@SiteId() siteId: string) {
    return this.searchService.getTrendingSearches(siteId);
  }

  @SkipAuth()
  @Post('track')
  async trackSearch(
    @Body('query') query: string,
    @Body('resultsCount') resultsCount: number,
    @SiteId() siteId: string,
  ) {
    return this.searchService.trackSearch(query, siteId, resultsCount);
  }
}
