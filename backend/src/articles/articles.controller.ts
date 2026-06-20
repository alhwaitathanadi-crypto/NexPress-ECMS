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
  HttpStatus,
} from '@nestjs/common';
import { CacheInterceptor, CacheKey, CacheTTL } from '@nestjs/cache-manager';
import { ArticlesService } from './articles.service';
import { ArticleStatus } from './enums/article-status.enum';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { RequirePermissions } from '../auth/decorators/permissions.decorator';
import { PERMISSIONS } from '../users/constants/permissions.constant';
import type { RequestWithUser } from '../auth/interfaces/request-with-user.interface';
import { GetUser } from '../auth/decorators/get-user.decorator';
import { User } from '../users/entities/user.entity';
import { CreateArticleDto } from './dto/create-article.dto';
import { UpdateArticleDto } from './dto/update-article.dto';
import { BulkUpdateArticlesDto } from './dto/bulk-update-articles.dto';
import {
  ApiTags,
  ApiOperation,
  ApiBearerAuth,
  ApiQuery,
} from '@nestjs/swagger';
import { SiteId } from '../sites/decorators/site-id.decorator';
import { TenantInterceptor } from '../sites/interceptors/tenant.interceptor';

import { ThrottlerGuard } from '@nestjs/throttler';
import { SubscriptionGuard } from '../auth/guards/subscription.guard';

@ApiTags('articles')
@ApiBearerAuth()
@UseInterceptors(TenantInterceptor)
@Controller('articles')
export class ArticlesController {
  constructor(private readonly articlesService: ArticlesService) {}

  @Post(':id/view')
  @ApiOperation({ summary: 'Track article view (public)' })
  async trackView(
    @Param('id') id: string,
    @SiteId() siteId: string,
    @Req() req: any,
  ) {
    const ip =
      req.ip || req.headers['x-forwarded-for'] || req.connection.remoteAddress;
    const userAgent = req.headers['user-agent'];
    const referrer = req.headers['referer'];
    return this.articlesService.trackView(id, siteId, ip, userAgent, referrer);
  }

  @Get('slug/:slug')
  @ApiOperation({ summary: 'Get article by slug (public)' })
  @UseGuards(SubscriptionGuard)
  @UseInterceptors(CacheInterceptor)
  findBySlug(
    @Param('slug') slug: string,
    @SiteId() siteId: string,
    @Req() req: RequestWithUser,
  ) {
    const { subscriptionStatus } = req;
    return this.articlesService.findBySlug(slug, siteId).then((article) => {
      if (article && article.isPremium && !subscriptionStatus?.isSubscribed) {
        // Teaser: first 20% of words (minimum 50 words for context)
        const words = (article.content || '').split(' ');
        const teaserLength = Math.max(Math.floor(words.length * 0.2), 50);
        const teaser = words.slice(0, teaserLength).join(' ');

        return {
          ...article,
          content: teaser + '...',
          isLocked: true,
        };
      }
      return article;
    });
  }

  @Post(':id/view')
  @ApiOperation({ summary: 'Increment article view count (public)' })
  incrementView(@Param('id') id: string) {
    return this.articlesService.incrementViews(id);
  }

  @Get('public/sitemap')
  @ApiOperation({ summary: 'Get all published articles for sitemap' })
  @UseInterceptors(CacheInterceptor)
  @CacheTTL(3600)
  async getPublicSitemap(@SiteId() siteId: string) {
    return this.articlesService.findAll(
      { status: ArticleStatus.PUBLISHED, limit: 1000 },
      siteId,
    );
  }


  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard, ThrottlerGuard)
  @RequirePermissions(PERMISSIONS.ARTICLES_CREATE)
  @ApiOperation({ summary: 'Create a new article' })
  async create(
    @Body() createArticleDto: CreateArticleDto,
    @SiteId() siteId: string,
    @GetUser() user: User,
  ) {
    return this.articlesService.create(
      createArticleDto as any,
      user.id,
      siteId,
    );
  }

  @Get()
  @UseGuards(JwtAuthGuard, RolesGuard, ThrottlerGuard)
  @ApiOperation({ summary: 'Get all articles with advanced filtering' })
  @ApiQuery({ name: 'status', enum: ArticleStatus, required: false })
  @ApiQuery({ name: 'categoryId', required: false })
  @ApiQuery({
    name: 'tags',
    required: false,
    description: 'Comma-separated tag IDs',
  })
  @ApiQuery({ name: 'authorId', required: false })
  @ApiQuery({ name: 'authorRefId', required: false })
  @ApiQuery({ name: 'dateFrom', required: false })
  @ApiQuery({ name: 'dateTo', required: false })
  @ApiQuery({ name: 'search', required: false })
  findAll(
    @Query('status') status?: ArticleStatus,
    @Query('page') page?: number,
    @Query('limit') limit?: number,
    @Query('categoryId') categoryId?: string,
    @Query('tags') tags?: string,
    @Query('authorId') authorId?: string,
    @Query('authorRefId') authorRefId?: string,
    @Query('dateFrom') dateFrom?: string,
    @Query('dateTo') dateTo?: string,
    @Query('search') search?: string,
    @Query('sortBy') sortBy?: string,
    @Query('sortOrder') sortOrder?: 'ASC' | 'DESC',
    @SiteId() siteId?: string,
  ) {
    return this.articlesService.findAll(
      {
        status,
        page,
        limit,
        categoryId,
        tags,
        authorId,
        authorRefId,
        dateFrom,
        dateTo,
        search,
        sortBy,
        sortOrder,
      },
      siteId,
    );
  }

  @Get(':id')
  @UseGuards(JwtAuthGuard, RolesGuard, ThrottlerGuard, SubscriptionGuard)
  @ApiOperation({ summary: 'Get article by ID' })
  findOne(@Param('id') id: string, @SiteId() siteId: string, @Req() req: any) {
    // SubscriptionGuard already decorates req.user if present
    return this.articlesService.findOne(id, siteId, req.user);
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard, RolesGuard, ThrottlerGuard)
  @RequirePermissions(PERMISSIONS.ARTICLES_EDIT_ANY, PERMISSIONS.ARTICLES_EDIT_OWN)
  @ApiOperation({ summary: 'Update article content' })
  async update(
    @Param('id') id: string,
    @Body() updateArticleDto: UpdateArticleDto,
    @GetUser() user: User,
    @SiteId() siteId: string,
  ) {
    return this.articlesService.update(id, updateArticleDto, user.id, siteId);
  }

  @Patch(':id/status')
  @UseGuards(JwtAuthGuard, RolesGuard, ThrottlerGuard)
  @RequirePermissions(PERMISSIONS.ARTICLES_PUBLISH)
  @ApiOperation({ summary: 'Update article status (Workflow)' })
  updateStatus(
    @Param('id') id: string,
    @Body('status') status: ArticleStatus,
    @SiteId() siteId: string,
  ) {
    return this.articlesService.updateStatus(id, status, siteId);
  }

  @Post(':id/view')
  @UseGuards(JwtAuthGuard, RolesGuard, ThrottlerGuard)
  @ApiOperation({ summary: 'Increment article view count' })
  incrementViews(@Param('id') id: string, @Req() req: RequestWithUser) {
    return this.articlesService.incrementViews(id, req.user?.id);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard, RolesGuard, ThrottlerGuard)
  @RequirePermissions(PERMISSIONS.ARTICLES_DELETE)
  @ApiOperation({ summary: 'Delete article' })
  async remove(@Param('id') id: string, @SiteId() siteId: string) {
    return this.articlesService.remove(id, siteId);
  }

  @Post(':id/submit')
  @UseGuards(JwtAuthGuard, RolesGuard, ThrottlerGuard)
  @RequirePermissions(PERMISSIONS.ARTICLES_SUBMIT)
  @ApiOperation({ summary: 'Submit article for review' })
  async submit(@Param('id') id: string, @SiteId() siteId: string) {
    return this.articlesService.updateStatus(
      id,
      ArticleStatus.PENDING_REVIEW,
      siteId,
    );
  }

  @Post(':id/approve')
  @UseGuards(JwtAuthGuard, RolesGuard, ThrottlerGuard)
  @RequirePermissions(PERMISSIONS.ARTICLES_APPROVE)
  @ApiOperation({ summary: 'Approve a pending article' })
  async approve(@Param('id') id: string, @SiteId() siteId: string) {
    return this.articlesService.updateStatus(
      id,
      ArticleStatus.APPROVED,
      siteId,
    );
  }

  @Post(':id/reject')
  @UseGuards(JwtAuthGuard, RolesGuard, ThrottlerGuard)
  @RequirePermissions(PERMISSIONS.ARTICLES_REJECT)
  @ApiOperation({ summary: 'Reject a pending article with feedback' })
  async reject(
    @Param('id') id: string,
    @Body('feedback') feedback: string,
    @SiteId() siteId: string,
  ) {
    return this.articlesService.updateStatus(
      id,
      ArticleStatus.REJECTED,
      siteId,
      feedback,
    );
  }

  @Post(':id/publish')
  @UseGuards(JwtAuthGuard, RolesGuard, ThrottlerGuard)
  @RequirePermissions(PERMISSIONS.ARTICLES_PUBLISH)
  @ApiOperation({ summary: 'Publish an article' })
  async publish(@Param('id') id: string, @SiteId() siteId: string) {
    return this.articlesService.updateStatus(
      id,
      ArticleStatus.PUBLISHED,
      siteId,
    );
  }

  @Post(':id/unpublish')
  @UseGuards(JwtAuthGuard, RolesGuard, ThrottlerGuard)
  @RequirePermissions(PERMISSIONS.ARTICLES_PUBLISH)
  @ApiOperation({ summary: 'Unpublish an article' })
  async unpublish(@Param('id') id: string, @SiteId() siteId: string) {
    return this.articlesService.updateStatus(id, ArticleStatus.DRAFT, siteId);
  }

  @Get(':id/lock')
  @UseGuards(JwtAuthGuard, RolesGuard, ThrottlerGuard)
  @ApiOperation({ summary: 'Get current lock for an article' })
  async getLock(@Param('id') id: string) {
    return this.articlesService.getLock(id);
  }

  @Post(':id/lock')
  @UseGuards(JwtAuthGuard, RolesGuard, ThrottlerGuard)
  @ApiOperation({ summary: 'Acquire edit lock for an article' })
  async lockArticle(@Param('id') id: string, @Req() req: RequestWithUser) {
    return this.articlesService.lockArticle(id, req.user.id);
  }

  @Delete(':id/lock')
  @UseGuards(JwtAuthGuard, RolesGuard, ThrottlerGuard)
  @ApiOperation({ summary: 'Release edit lock for an article' })
  async unlockArticle(@Param('id') id: string, @Req() req: RequestWithUser) {
    return this.articlesService.unlockArticle(id, req.user.id);
  }

  // Article Version History (Audit Trail)
  @Get(':id/versions')
  @UseGuards(JwtAuthGuard, RolesGuard, ThrottlerGuard)
  @ApiOperation({ summary: 'Get version history (Audit Trail) for an article' })
  async getVersions(@Param('id') id: string) {
    return this.articlesService.getVersions(id);
  }

  @Post(':id/versions/:versionId/restore')
  @UseGuards(JwtAuthGuard, RolesGuard, ThrottlerGuard)
  @ApiOperation({ summary: 'Restore a specific permanent version' })
  async restoreVersion(
    @Param('id') id: string,
    @Param('versionId') versionId: string,
    @Req() req: RequestWithUser,
  ) {
    return this.articlesService.restoreVersion(id, versionId, req.user.id);
  }

  @Patch('bulk/status')
  @UseGuards(JwtAuthGuard, RolesGuard, ThrottlerGuard)
  @RequirePermissions(PERMISSIONS.ARTICLES_PUBLISH)
  @ApiOperation({ summary: 'Bulk update article status' })
  async bulkUpdate(
    @Body() bulkUpdateDto: BulkUpdateArticlesDto,
    @SiteId() siteId: string,
  ) {
    const { ids, ...data } = bulkUpdateDto;
    return this.articlesService.bulkUpdate(ids, data as any, siteId);
  }

  @Delete('bulk')
  @UseGuards(JwtAuthGuard, RolesGuard, ThrottlerGuard)
  @RequirePermissions(PERMISSIONS.ARTICLES_DELETE)
  @ApiOperation({ summary: 'Bulk delete articles' })
  async bulkDelete(@Body('ids') ids: string[], @SiteId() siteId: string) {
    return this.articlesService.bulkRemove(ids, siteId);
  }

  @Post('import/wordpress')
  @UseGuards(JwtAuthGuard, RolesGuard, ThrottlerGuard)
  @RequirePermissions(PERMISSIONS.ARTICLES_CREATE)
  @ApiOperation({ summary: 'Import articles from a WordPress site' })
  importFromWordPress(
    @Body() body: { wpUrl: string; limit?: number },
    @SiteId() siteId: string,
    @Req() req: RequestWithUser,
  ) {
    return this.articlesService.importFromWordPress(
      body.wpUrl,
      'admin', // Default placeholder or fetch from body/settings
      'xxxx-yyyy-zzzz-wwww', // Default placeholder
      siteId,
      req.user.id,
    );
  }
}
