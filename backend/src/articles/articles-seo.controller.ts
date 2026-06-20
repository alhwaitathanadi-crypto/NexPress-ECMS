import { Controller, Post, Get, Body, UseGuards, Req, Query } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { AIService } from '../ai/ai.service';
import { SearchService } from '../search/search.service';
import { ArticlesService } from './articles.service';
import { AnalyzeSEODto } from './dto/analyze-seo.dto';
import { Throttle } from '@nestjs/throttler';

@ApiTags('Articles SEO')
@Controller('articles/seo')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class ArticlesSEOController {
  constructor(
    private readonly aiService: AIService,
    private readonly searchService: SearchService,
    private readonly articlesService: ArticlesService,
  ) {}

  @Post('score')
  @ApiOperation({ summary: 'Calculate real-time SEO score (Fast/Debounced)' })
  async calculateScore(@Body() dto: AnalyzeSEODto) {
    return this.aiService.calculateSEOScore({
      title: dto.title,
      content: dto.content,
      keyword: dto.focusKeyword || '',
      description: dto.description || '',
      headings: dto.headings || [],
      linksCount: dto.linksCount || 0,
    });
  }

  @Post('analyze')
  @Throttle({ default: { limit: 5, ttl: 60000 } })
  @ApiOperation({ summary: 'Full AI SEO Analysis (Gemini Powered)' })
  async fullAnalysis(@Body() dto: AnalyzeSEODto) {
    const topic = dto.focusKeyword || dto.title;
    const contentGap = await this.aiService.getContentGap(topic, dto.content);

    // We can add more AI checks here later (Tone, Multi-language specific)
    return {
      contentGap,
      suggestions: [
        'تأكد من استخدام الكلمات المفتاحية في العناوين الفرعية.',
        'أضف المزيد من النص البديل (Alt Text) للصور.',
      ],
    };
  }

  @Post('suggest-links')
  @ApiOperation({ summary: 'Suggest internal links based on content' })
  async suggestLinks(@Body() dto: { content: string; siteId: string }) {
    // Extract keywords from content (simple approach for now)
    const words = dto.content
      .split(/\s+/)
      .filter((w) => w.length > 4)
      .slice(0, 5);
    const query = words.join(' ');

    const results = await this.searchService.unifiedSearch(query, dto.siteId);
    return results.articles.filter((a) => a.id !== undefined).slice(0, 5);
  }

  @Get('bulk-audit')
  @ApiOperation({ summary: 'Run a bulk SEO audit on recent articles' })
  async bulkAudit(
    @Query('siteId') siteId?: string,
    @Query('limit') limit?: number,
  ) {
    return this.articlesService.getBulkSEOAudit(siteId, limit || 20);
  }

  @Get('broken-links')
  @ApiOperation({ summary: 'Find broken outgoing links in recent articles' })
  async getBrokenLinks(
    @Query('siteId') siteId?: string,
    @Query('limit') limit?: number,
  ) {
    return this.articlesService.getBrokenLinks(siteId, limit || 10);
  }
}
