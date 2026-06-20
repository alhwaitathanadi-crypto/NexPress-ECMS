import { Controller, Post, Get, Body, Query, UseGuards, Req } from '@nestjs/common';
import { AIService } from './ai.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { RequirePermissions } from '../auth/decorators/permissions.decorator';
import { PERMISSIONS } from '../users/constants/permissions.constant';
import { UserRole } from '../users/enums/user-role.enum';
import { Roles } from '../auth/decorators/roles.decorator';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';

@ApiTags('ai')
@Controller('ai')
@UseGuards(JwtAuthGuard, RolesGuard)
@ApiBearerAuth()
export class AIController {
  constructor(private readonly aiService: AIService) {}

  @Post('suggest-tags')
  @RequirePermissions(PERMISSIONS.ARTICLES_EDIT_OWN)
  @ApiOperation({ summary: 'Suggest tags based on content' })
  async suggestTags(@Body('content') content: string) {
    return this.aiService.suggestTags(content);
  }

  @Post('summarize')
  @RequirePermissions(PERMISSIONS.ARTICLES_EDIT_OWN)
  @ApiOperation({ summary: 'Summarize article content' })
  async summarize(@Body('content') content: string) {
    const summary = await this.aiService.summarize(content);
    return { summary };
  }

  @Post('titles')
  @RequirePermissions(PERMISSIONS.ARTICLES_EDIT_OWN)
  @ApiOperation({ summary: 'Suggest titles based on content' })
  async generateTitles(@Body('content') content: string) {
    return this.aiService.generateTitles(content);
  }

  @Get('admin/logs')
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Get AI usage logs (Admin only)' })
  @ApiQuery({ name: 'siteId', required: false })
  @ApiQuery({ name: 'page', required: false })
  @ApiQuery({ name: 'limit', required: false })
  async getLogs(
    @Req() req: any,
    @Query('siteId') siteId?: string,
    @Query('page') page?: number,
    @Query('limit') limit?: number,
  ) {
    return this.aiService.getLogs({ siteId, page, limit });
  }

  @Post('admin/test-prompt')
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Test a direct prompt with Gemini (Admin only)' })
  async testPrompt(@Body('prompt') prompt: string) {
    // We can reuse summarize or add a generic method, for now use summarize as a test
    const response = await this.aiService.summarize(prompt);
    return { response };
  }
}
