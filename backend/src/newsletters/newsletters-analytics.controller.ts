import { Controller, Get, Param, Res, Query } from '@nestjs/common';
import type { Response } from 'express';
import { AnalyticsService } from './analytics.service';
import { SkipAuth } from '../auth/decorators/skip-auth.decorator';

@Controller('newsletters/track')
export class NewslettersAnalyticsController {
  constructor(private readonly analyticsService: AnalyticsService) {}

  @SkipAuth()
  @Get('open/:campaignId/:subscriberId')
  async trackOpen(
    @Param('campaignId') campaignId: string,
    @Res() res: Response,
  ) {
    await this.analyticsService.recordOpen(campaignId);

    // Return a 1x1 transparent GIF
    const buffer = Buffer.from(
      'R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7',
      'base64',
    );
    res.set('Content-Type', 'image/gif');
    res.set(
      'Cache-Control',
      'no-store, no-cache, must-revalidate, proxy-revalidate',
    );
    res.send(buffer);
  }

  @SkipAuth()
  @Get('click/:campaignId')
  async trackClick(
    @Param('campaignId') campaignId: string,
    @Query('url') url: string,
    @Res() res: Response,
  ) {
    await this.analyticsService.recordClick(campaignId);
    return res.redirect(url || '/');
  }

  @SkipAuth()
  @Get('whatsapp-share/:campaignId')
  async trackWhatsAppShare(@Param('campaignId') campaignId: string) {
    return this.analyticsService.recordWhatsAppShare(campaignId);
  }
}
