import { Controller, Post, Param, Body, UseGuards } from '@nestjs/common';
import { AutomationsService } from './automations.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';

@Controller('automations-test')
export class AutomationsTestController {
  constructor(private automationsService: AutomationsService) {}

  @Post('daily-brief/:siteId')
  async triggerDailyBrief(@Param('siteId') siteId: string) {
    await this.automationsService.generateAndSendDailyBrief(siteId);
    return { success: true, message: 'Daily brief triggered manually' };
  }
}
