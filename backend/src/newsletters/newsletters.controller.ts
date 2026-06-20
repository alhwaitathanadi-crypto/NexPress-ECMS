import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  UseGuards,
  Req,
} from '@nestjs/common';
import { NewslettersService } from './newsletters.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { RequirePermissions } from '../auth/decorators/permissions.decorator';
import { PERMISSIONS } from '../users/constants/permissions.constant';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';

import { SiteId } from '../sites/decorators/site-id.decorator';

@ApiTags('newsletters')
@Controller('newsletters')
export class NewslettersController {
  constructor(private readonly newslettersService: NewslettersService) {}

  // Public Endpoints
  @Post('subscribe')
  @ApiOperation({ summary: 'Subscribe an email to the newsletter' })
  async subscribe(@Body('email') email: string, @SiteId() siteId: string) {
    return this.newslettersService.subscribe(email, siteId);
  }

  @Post('unsubscribe')
  @ApiOperation({ summary: 'Unsubscribe an email from the newsletter' })
  async unsubscribe(@Body('email') email: string, @SiteId() siteId: string) {
    await this.newslettersService.unsubscribe(email, siteId);
    return { message: 'تم إلغاء الاشتراك بنجاح' };
  }

  // Admin Endpoints
  @Get('subscribers')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @RequirePermissions(PERMISSIONS.SETTINGS_MANAGE)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get all subscribers' })
  async getAllSubscribers(@SiteId() siteId: string) {
    return this.newslettersService.getAllSubscribers(siteId);
  }

  @Post('campaigns')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @RequirePermissions(PERMISSIONS.ARTICLES_PUBLISH)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Create a new campaign' })
  async createCampaign(
    @Body('subject') subject: string,
    @Body('content') content: string,
    @Body('designConfig') designConfig: any,
    @Body('scheduledFor') scheduledFor: string,
    @Req() req: any,
    @SiteId() siteId: string,
  ) {
    return this.newslettersService.createCampaign(
      subject,
      content,
      req.user.id,
      siteId,
      designConfig,
      scheduledFor,
    );
  }

  @Get('campaigns')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @RequirePermissions(PERMISSIONS.ARTICLES_PUBLISH)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get all campaigns' })
  async getCampaigns(@SiteId() siteId: string) {
    return this.newslettersService.getCampaigns(siteId);
  }

  @Post('campaigns/:id/send')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @RequirePermissions(PERMISSIONS.ARTICLES_PUBLISH)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Send a campaign immediately' })
  async sendCampaign(@Param('id') id: string, @SiteId() siteId: string) {
    return this.newslettersService.sendCampaign(id, siteId);
  }

  @Post('generate-digest')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @RequirePermissions(PERMISSIONS.ARTICLES_PUBLISH)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Generate an AI-powered newsletter digest' })
  async generateAIDigest(@Req() req: any, @SiteId() siteId: string) {
    return this.newslettersService.generateAIDigest(siteId, req.user.id);
  }
}
