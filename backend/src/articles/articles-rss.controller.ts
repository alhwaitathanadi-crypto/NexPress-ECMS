import { Controller, Get, Param, Query, Header } from '@nestjs/common';
import { RssService } from './rss.service';
import { ApiTags, ApiOperation } from '@nestjs/swagger';

@ApiTags('public')
@Controller('public/rss')
export class ArticlesRssController {
  constructor(private readonly rssService: RssService) {}

  @Get()
  @ApiOperation({ summary: 'Get main RSS feed' })
  @Header('Content-Type', 'application/xml')
  async getMainFeed(@Query('siteId') siteId?: string) {
    return this.rssService.generateFeed(siteId);
  }

  @Get(':categoryId')
  @ApiOperation({ summary: 'Get categorical RSS feed' })
  @Header('Content-Type', 'application/xml')
  async getCategoryFeed(
    @Param('categoryId') categoryId: string,
    @Query('siteId') siteId?: string,
  ) {
    return this.rssService.generateFeed(siteId, categoryId);
  }
}
