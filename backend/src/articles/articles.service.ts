import {
  Injectable,
  NotFoundException,
  BadRequestException,
  InternalServerErrorException,
  Inject,
  forwardRef,
} from '@nestjs/common';
import { AIService } from '../ai/ai.service';
import { ConfigService } from '@nestjs/config';
import axios from 'axios';
import { UAParser } from 'ua-parser-js';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DeepPartial, FindOptionsWhere, In } from 'typeorm';
import { Article } from './entities/article.entity';
import { ArticleVersion } from './entities/article-version.entity';
import { ArticleLock } from './entities/article-lock.entity';
import { ArticlesGateway } from './articles.gateway';
import { ArticleComment } from './entities/article-comment.entity';
import { ArticleView } from './entities/article-view.entity';
import { ArticleStatus } from './enums/article-status.enum';
import { Tag } from '../tags/entities/tag.entity';
import { UsersService } from '../users/users.service';
import { NotificationsService } from '../notifications/notifications.service';
import { NotificationType } from '../notifications/entities/notification.entity';
import { SocialService } from '../social/social.service';
import { SubscriptionsService } from '../subscriptions/subscriptions.service';
import { RecommendationService } from '../recommendations/recommendation.service';
import { SitesService } from '../sites/sites.service';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { ArticleStatusChangedEvent } from '../notifications/events/article-events';
import { WebhooksService } from '../webhooks/webhooks.service';
import { MeilisearchService } from '../search/meilisearch.service';
import { SearchSyncService } from './search-sync.service';
import { RealtimeService } from '../analytics/realtime.service';

interface WordPressPost {
  title?: { rendered?: string };
  content?: { rendered?: string };
  excerpt?: { rendered?: string };
  slug?: string;
  date: string;
  _embedded?: {
    'wp:featuredmedia'?: Array<{ source_url?: string }>;
  };
}

@Injectable()
export class ArticlesService {
  constructor(
    @InjectRepository(Article)
    private articlesRepository: Repository<Article>,
    @InjectRepository(Tag)
    private tagsRepository: Repository<Tag>,
    private usersService: UsersService,
    private notificationsService: NotificationsService,
    private socialService: SocialService,
    private sitesService: SitesService,
    @Inject(forwardRef(() => RecommendationService))
    private recommendationService: RecommendationService,
    @InjectRepository(ArticleVersion)
    private readonly versionsRepository: Repository<ArticleVersion>,
    @InjectRepository(ArticleLock)
    private readonly locksRepository: Repository<ArticleLock>,
    @InjectRepository(ArticleComment)
    private readonly commentsRepository: Repository<ArticleComment>,
    @InjectRepository(ArticleView)
    private readonly viewsRepository: Repository<ArticleView>,
    private readonly realtimeService: RealtimeService,
    private articlesGateway: ArticlesGateway,
    private eventEmitter: EventEmitter2,
    private webhooksService: WebhooksService,
    private configService: ConfigService,
    private meilisearchService: MeilisearchService,
    private searchSyncService: SearchSyncService,
    private subscriptionsService: SubscriptionsService,
    private aiService: AIService,
  ) {}

  async getLock(articleId: string): Promise<ArticleLock | null> {
    const lock = await this.locksRepository.findOne({
      where: { articleId },
      relations: ['lockedBy'],
    });

    if (lock && lock.expiresAt < new Date()) {
      await this.locksRepository.delete({ articleId });
      return null;
    }

    return lock;
  }

  async lockArticle(articleId: string, userId: string): Promise<ArticleLock> {
    const existingLock = await this.getLock(articleId);
    if (existingLock && existingLock.lockedById !== userId) {
      throw new BadRequestException(
        `ÙØ°Ø§ Ø§ÙÙÙØ§Ù ÙØªÙ ØªØ­Ø±ÙØ±Ù Ø­Ø§ÙÙØ§Ù Ø¨ÙØ§Ø³Ø·Ø© ${existingLock.lockedBy?.fullName}`,
      );
    }

    const expiresAt = new Date();
    expiresAt.setMinutes(expiresAt.getMinutes() + 5);

    const lock = this.locksRepository.create({
      articleId,
      lockedById: userId,
      expiresAt,
    });

    return this.locksRepository.save(lock);
  }

  async unlockArticle(articleId: string, userId: string): Promise<void> {
    await this.locksRepository.delete({ articleId, lockedById: userId });
  }

  async saveVersion(
    article: Article,
    userId: string,
    note?: string,
  ): Promise<ArticleVersion> {
    const version = this.versionsRepository.create({
      articleId: article.id,
      snapshot: {
        title: article.title,
        subtitle: article.subtitle,
        content: article.content,
        excerpt: article.excerpt,
        status: article.status,
        metaTags: article.metaTags,
        featuredImage: article.featuredImage,
      },
      savedById: userId,
      changeNote: note,
    });
    return this.versionsRepository.save(version);
  }

  async getVersions(articleId: string): Promise<ArticleVersion[]> {
    return this.versionsRepository.find({
      where: { articleId },
      relations: ['savedBy'],
      order: { createdAt: 'DESC' } as any,
    });
  }

  async restoreVersion(
    articleId: string,
    versionId: string,
    restorerId: string,
  ): Promise<Article> {
    const article = await this.findOne(articleId);
    const version = await this.versionsRepository.findOne({
      where: { id: versionId, articleId },
    });

    if (!version) {
      throw new NotFoundException(`Version with ID ${versionId} not found`);
    }

    await this.saveVersion(
      article,
      restorerId,
      'ØªÙÙØ§Ø¦Ù: Ø­ÙØ¸ ÙØ³Ø®Ø© Ø§Ø­ØªÙØ§Ø·ÙØ© ÙØ¨Ù Ø§Ø³ØªØ¹Ø§Ø¯Ø© ÙØ³Ø®Ø© ÙØ¯ÙÙØ©',
    );

    article.title = version.snapshot.title!;
    article.subtitle = version.snapshot.subtitle!;
    article.content = version.snapshot.content!;
    article.excerpt = version.snapshot.excerpt!;
    article.status = version.snapshot.status!;
    article.metaTags = version.snapshot.metaTags!;
    article.featuredImage = version.snapshot.featuredImage!;

    return this.articlesRepository.save(article);
  }

  async create(
    articleData: Partial<Article> & { tagIds?: string[] },
    authorId: string,
    siteId: string,
  ): Promise<Article> {
    let attempts = 0;
    const maxAttempts = 3;

    let tags: Tag[] = [];
    if (articleData.tagIds && articleData.tagIds.length > 0) {
      tags = await this.tagsRepository.findBy({ id: In(articleData.tagIds) });
    }

    while (attempts < maxAttempts) {
      try {
        const slug = this.generateSlug(articleData.title || '');
        const article = this.articlesRepository.create({
          ...articleData,
          authorId,
          authorRefId: articleData.authorRefId || authorId,
          siteId,
          slug,
          subtitle: articleData.subtitle,
          tags,
          metaTags: articleData.metaTags ? articleData.metaTags : undefined,
          scheduledFor: articleData.scheduledFor
            ? new Date(articleData.scheduledFor)
            : undefined,
          status: articleData.scheduledFor
            ? ArticleStatus.APPROVED
            : ArticleStatus.DRAFT,
          postToSocial: articleData.postToSocial ?? false,
        });
        const saved = await this.articlesRepository.save(article);
        await this.syncToMeilisearch(saved);
        return saved;
      } catch (error: unknown) {
        if (
          error &&
          typeof error === 'object' &&
          'code' in error &&
          error.code === '23505' &&
          attempts < maxAttempts - 1
        ) {
          attempts++;
          continue;
        }
        throw error;
      }
    }
    throw new InternalServerErrorException(
      'Failed to create article after maximum attempts',
    );
  }

  async findAll(
    query: {
      status?: ArticleStatus;
      page?: number;
      limit?: number;
      categoryId?: string;
      scheduledFor?: string | Date;
      tags?: string;
      authorId?: string;
      authorRefId?: string;
      dateFrom?: string;
      dateTo?: string;
      search?: string;
      sortBy?: string;
      sortOrder?: 'ASC' | 'DESC';
    },
    siteId?: string,
  ): Promise<{ items: Article[]; total: number; page: number; limit: number }> {
    const {
      status,
      page = 1,
      limit = 20,
      categoryId,
      scheduledFor,
      tags,
      authorId,
      authorRefId,
      dateFrom,
      dateTo,
      search,
      sortBy = 'createdAt',
      sortOrder = 'DESC',
    } = query;

    const qb = this.articlesRepository
      .createQueryBuilder('article')
      .leftJoinAndSelect('article.author', 'author')
      .leftJoinAndSelect('article.authorRef', 'authorRef')
      .leftJoinAndSelect('article.category', 'category')
      .leftJoinAndSelect('article.tags', 'tags');

    if (siteId) {
      qb.andWhere('article.siteId = :siteId', { siteId });
    }

    if (status) qb.andWhere('article.status = :status', { status });
    if (categoryId) {
      const categoryIds = categoryId.split(',');
      qb.andWhere('article.categoryId IN (:...categoryIds)', { categoryIds });
    }
    if (authorId) {
      const authorIds = authorId.split(',');
      qb.andWhere('article.authorId IN (:...authorIds)', { authorIds });
    }
    if (authorRefId) {
      const authorRefIds = authorRefId.split(',');
      qb.andWhere('article.authorRefId IN (:...authorRefIds)', {
        authorRefIds,
      });
    }
    if (scheduledFor)
      qb.andWhere('article.scheduledFor = :scheduledFor', { scheduledFor });

    if (dateFrom)
      qb.andWhere('article.createdAt >= :dateFrom', {
        dateFrom: new Date(dateFrom),
      });
    if (dateTo)
      qb.andWhere('article.createdAt <= :dateTo', { dateTo: new Date(dateTo) });

    if (tags) {
      const tagList = tags.split(',');
      tagList.forEach((tagId, index) => {
        const alias = `tag_${index}`;
        qb.innerJoin('article.tags', alias, `${alias}.id = :tagId_${index}`, {
          [`tagId_${index}`]: tagId,
        });
      });
    }

    if (search) {
      qb.andWhere(
        '(LOWER(article.title) LIKE LOWER(:search) OR LOWER(author.fullName) LIKE LOWER(:search) OR LOWER(authorRef.name) LIKE LOWER(:search))',
        { search: `%${search}%` },
      );
    }

    qb.orderBy(`article.${sortBy}`, sortOrder);

    const [items, total] = await qb
      .skip((page - 1) * limit)
      .take(limit)
      .getManyAndCount();

    return { items, total, page, limit };
  }

  async findOne(
    id: string,
    siteId?: string,
    user?: any,
  ): Promise<Article | any> {
    const where: any = { id };
    if (siteId) where.siteId = siteId;

    const article = await this.articlesRepository.findOne({
      where,
      relations: ['author', 'authorRef', 'category', 'tags'],
    });

    if (!article) {
      throw new NotFoundException(`Article with ID ${id} not found`);
    }

    // Content Gating Logic for Subscriptions
    const hasAccess = await this.subscriptionsService.checkArticleAccess(
      article,
      user,
    );

    if (article.isPremium && !hasAccess) {
      return {
        ...article,
        content: null, // Mask full content
        excerpt:
          article.excerpt ||
          (article.content ? article.content.substring(0, 500) + '...' : ''),
        isGated: true,
      };
    }

    return article;
  }

  async findBySlug(
    slug: string,
    siteId?: string,
    user?: any,
  ): Promise<Article | any> {
    const where: any = { slug };
    if (siteId) where.siteId = siteId;

    const article = await this.articlesRepository.findOne({
      where,
      relations: ['author', 'authorRef', 'category', 'tags'],
    });

    if (!article) {
      throw new NotFoundException(`Article with slug ${slug} not found`);
    }

    // Content Gating Logic for Subscriptions
    const hasAccess = await this.subscriptionsService.checkArticleAccess(
      article,
      user,
    );

    if (article.isPremium && !hasAccess) {
      return {
        ...article,
        content: null, // Mask full content
        excerpt:
          article.excerpt ||
          (article.content ? article.content.substring(0, 500) + '...' : ''),
        isGated: true,
      };
    }

    return article;
  }

  async update(
    id: string,
    updateData: Partial<Article> & { tagIds?: string[] },
    editorId: string,
    siteId?: string,
  ): Promise<Article> {
    const article = await this.findOne(id, siteId);
    if (!article) throw new NotFoundException('Article not found');

    const lock = await this.getLock(id);
    if (lock && lock.lockedById !== editorId) {
      throw new BadRequestException(
        `لا يمكنك التعديل: المقال مقفل حالياً بواسطة ${lock.lockedBy?.fullName}`,
      );
    }

    if (updateData.title) {
      updateData.slug = this.generateSlug(updateData.title);
    }
    if (updateData.categoryId !== undefined)
      article.categoryId = updateData.categoryId;
    if (updateData.metaTags !== undefined)
      article.metaTags = updateData.metaTags;
    if (updateData.scheduledFor !== undefined) {
      article.scheduledFor = updateData.scheduledFor
        ? new Date(updateData.scheduledFor)
        : null;
    }

    if (updateData.tagIds !== undefined) {
      article.tags = await this.tagsRepository.findBy({
        id: In(updateData.tagIds),
      });
    }

    if (updateData.postToSocial !== undefined) {
      article.postToSocial = updateData.postToSocial;
    }

    if (article.scheduledFor && article.status === ArticleStatus.DRAFT) {
      article.status = ArticleStatus.APPROVED;
    }

    await this.saveVersion(article, editorId, 'تحديث محتوى المقال');

    Object.assign(article, updateData);
    const saved = await this.articlesRepository.save(article);
    await this.syncToMeilisearch(saved);
    this.articlesGateway.broadcastPreviewUpdate(id, saved);
    return saved;
  }

  async updateStatus(
    id: string,
    status: ArticleStatus,
    siteId?: string,
    feedback?: string,
  ): Promise<Article> {
    const article = await this.findOne(id, siteId);
    const oldStatus = article.status;
    
    article.status = status;
    if (feedback !== undefined) {
      article.rejectionFeedback = feedback;
    }

    const savedArticle = await this.articlesRepository.save(article);
    await this.searchSyncService.syncArticle(savedArticle);

    if (oldStatus !== status) {
      if (status === ArticleStatus.PENDING_REVIEW) {
        // Notify all Editors/Admins of the site
        const editors = await this.usersService.findEditorsBySite(
          siteId || article.siteId,
        );
        editors.forEach((editor) => {
          this.notificationsService.create(
            editor,
            `مقال جديد بانتظار المراجعة: "${article.title}"`,
            NotificationType.ARTICLE_STATUS,
            article.id,
          );
        });
      } else if (article.author) {
        // Notify the Author
        let message = `تم تغيير حالة مقالك "${article.title}" إلى ${status}`;
        if (status === ArticleStatus.APPROVED)
          message = `تم اعتماد مقالك "${article.title}" بنجاح.`;
        if (status === ArticleStatus.REJECTED)
          message = `تم رفض مقالك "${article.title}". الملاحظات: ${feedback || 'لا يوجد'}`;
        if (status === ArticleStatus.PUBLISHED)
          message = `تم نشر مقالك "${article.title}" بنجاح!`;

        await this.notificationsService.create(
          article.author,
          message,
          NotificationType.ARTICLE_STATUS,
          article.id,
        );
      }
    }

    if (status === ArticleStatus.PUBLISHED && savedArticle.postToSocial) {
      this.socialService
        .postToAll(article.siteId, {
          title: savedArticle.title,
          slug: savedArticle.slug,
          excerpt: savedArticle.excerpt,
        })
        .catch((err) =>
          console.error(
            `Social posting failed for site ${article.siteId}`,
            err,
          ),
        );
    }

    if (
      status === ArticleStatus.PUBLISHED &&
      oldStatus !== ArticleStatus.PUBLISHED
    ) {
      try {
        const site = await this.sitesService.findOne(article.siteId);
        const webhookUrl = site.settings?.webhookUrl;

        if (webhookUrl) {
          const frontendUrl =
            process.env.FRONTEND_URL || 'http://localhost:3001';

          // Trigger standard webhook
          await this.webhooksService.trigger(webhookUrl, {
            event: 'article.published',
            siteId: article.siteId,
            article: {
              id: article.id,
              title: article.title,
              slug: article.slug,
              excerpt: article.excerpt,
              featuredImage: article.featuredImage,
              url: `${frontendUrl}/articles/${article.id}`,
            },
            timestamp: new Date().toISOString(),
          });

          // Trigger Zapier-specific if configured (SaaS feature)
          if (site.settings?.zapierWebhookUrl) {
            await this.webhooksService.triggerZapier(
              site.settings.zapierWebhookUrl,
              savedArticle,
            );
          }

          // Trigger GA4 Event if configured
          if (site.settings?.googleAnalyticsId && process.env.GA4_API_SECRET) {
            await this.webhooksService.triggerGA4Event(
              site.settings.googleAnalyticsId,
              process.env.GA4_API_SECRET,
              'article_publish',
              {
                article_id: article.id,
                article_title: article.title,
                site_id: article.siteId,
              },
            );
          }
        }
      } catch (e: unknown) {
        console.error(
          'Webhook trigger failed:',
          e instanceof Error ? e.message : String(e),
        );
      }
    }

    return savedArticle;
  }

  async remove(id: string, siteId?: string): Promise<void> {
    const article = await this.findOne(id, siteId);
    await this.articlesRepository.remove(article);

    // Sync deletion with Meilisearch
    await this.meilisearchService.deleteDocument('articles', id);
  }

  async bulkUpdate(
    ids: string[],
    data: Partial<Article>,
    siteId: string,
  ): Promise<void> {
    await this.articlesRepository.update(
      { id: In(ids), siteId },
      {
        ...data,
        updatedAt: new Date(),
      },
    );
  }

  async bulkRemove(ids: string[], siteId: string): Promise<void> {
    await this.articlesRepository.delete({
      id: In(ids),
      siteId,
    });
  }

  async incrementViews(id: string, userId?: string): Promise<void> {
    await this.articlesRepository.increment({ id }, 'views', 1);

    if (userId) {
      this.articlesRepository.findOne({ where: { id } }).then((article) => {
        if (article && article.categoryId) {
          this.recommendationService
            .trackView(userId, article.categoryId)
            .catch((err) =>
              console.error('Failed to track view for recommendations', err),
            );
        }
      });
    }
  }

  async getStats(siteId?: string) {
    const where: any = {};
    if (siteId) where.siteId = siteId;

    const totalArticles = await this.articlesRepository.count({ where });
    const publishedArticles = await this.articlesRepository.count({
      where: { ...where, status: ArticleStatus.PUBLISHED },
    });
    const pendingArticles = await this.articlesRepository.count({
      where: { ...where, status: ArticleStatus.PENDING_REVIEW },
    });
    const users = await this.usersService.findAll({ limit: 1, siteId });
    const totalUsers = users.total;

    return { totalArticles, publishedArticles, pendingArticles, totalUsers };
  }

  async getChartData(siteId?: string) {
    const qb = this.articlesRepository
      .createQueryBuilder('article')
      .select('date(article.created_at)', 'date')
      .addSelect('count(article.id)', 'count')
      .groupBy('date(article.created_at)')
      .orderBy('date', 'ASC')
      .limit(30);

    if (siteId) {
      qb.where('article.siteId = :siteId', { siteId });
    }

    const data = await qb.getRawMany();
    return data.map((item) => ({
      date: item.date,
      count: parseInt(item.count, 10),
    }));
  }

  async trackView(
    articleId: string,
    siteId: string,
    ip?: string,
    userAgent?: string,
    referrer?: string,
  ) {
    const parser = new UAParser(userAgent);
    const ua = parser.getResult();

    const view = this.viewsRepository.create({
      articleId,
      siteId,
      userAgent,
      referrer,
      ipHash: ip
        ? require('crypto').createHash('sha256').update(ip).digest('hex')
        : null,
      metadata: {
        device: ua.device.type || 'desktop',
        browser: ua.browser.name,
        os: ua.os.name,
        engine: ua.engine.name,
      },
    });

    // Track Real-time (sliding window in Redis)
    const visitorId = ip
      ? require('crypto')
          .createHash('md5')
          .update(ip + (userAgent || ''))
          .digest('hex')
      : 'anonymous';
    await this.realtimeService.trackVisitor(siteId, visitorId);

    return this.viewsRepository.save(view);
  }

  async getEditorProductivity(siteId?: string) {
    const qb = this.articlesRepository
      .createQueryBuilder('article')
      .leftJoinAndSelect('article.author', 'author')
      .select('author.fullName', 'name')
      .addSelect('COUNT(article.id)', 'articlesCount')
      .addSelect('SUM(article.views)', 'totalViews')
      .groupBy('author.id')
      .addGroupBy('author.fullName');

    if (siteId) {
      qb.where('article.siteId = :siteId', { siteId });
    }

    const data = await qb.getRawMany();
    return data.map((item) => ({
      name: item.name,
      articles: parseInt(item.articlesCount, 10),
      views: parseInt(item.totalViews || '0', 10),
    }));
  }

  async getSEOInsights(siteId?: string) {
    const total = await this.articlesRepository.count({
      where: siteId ? { siteId } : {},
    });

    const qb = this.articlesRepository.createQueryBuilder('article');
    if (siteId) qb.where('article.siteId = :siteId', { siteId });

    const withKeywords = await qb
      .clone()
      .andWhere("json_extract(article.metaTags, '$.focusKeyword') IS NOT NULL")
      .getCount();

    const withDescription = await qb
      .clone()
      .andWhere("json_extract(article.metaTags, '$.description') IS NOT NULL")
      .getCount();

    return {
      total,
      withKeywords,
      withDescription,
      seoHealth:
        total > 0 ? ((withKeywords + withDescription) / (total * 2)) * 100 : 0,
    };
  }

  /**
   * Admin: Bulk audit recent articles for SEO scores
   */
  async getBulkSEOAudit(siteId?: string, limit: number = 20) {
    const articles = await this.articlesRepository.find({
      where: siteId ? { siteId } : {},
      order: { createdAt: 'DESC' },
      take: limit,
      relations: ['author'],
    });

    const auditResults = articles.map(article => {
      const score = this.aiService.calculateSEOScore({
        title: article.title,
        content: article.content,
        keyword: article.metaTags?.focusKeyword || '',
        description: article.metaTags?.description || '',
        headings: [], // We'd need to parse HTML here for high accuracy
        linksCount: 0,
      });

      return {
        id: article.id,
        title: article.title,
        score: score.total,
        author: article.author?.fullName,
        createdAt: article.createdAt,
        status: article.status,
      };
    });

    return auditResults;
  }

  /**
   * Admin: Scan recent articles for broken links
   * (Simplified scanner for dashboard reporting)
   */
  async getBrokenLinks(siteId?: string, limit: number = 10) {
    const articles = await this.articlesRepository.find({
      where: siteId ? { siteId } : {},
      order: { createdAt: 'DESC' },
      take: limit,
      select: ['id', 'title', 'content', 'status', 'createdAt'],
    });

    const brokenLinks: Array<{
      articleId: string;
      articleTitle: string;
      url: string;
      status: number | string;
    }> = [];

    // Simple regex to find hrefs
    const linkRegex = /href="(https?:\/\/[^"]+)"/g;

    for (const article of articles) {
      if (!article.content) continue;
      
      let match;
      const urls: string[] = [];
      while ((match = linkRegex.exec(article.content)) !== null) {
        urls.push(match[1]);
      }

      // Check max 3 links per article to avoid timeout
      for (const url of urls.slice(0, 3)) {
        try {
          const res = await axios.head(url, { timeout: 2000 });
          if (res.status >= 400) {
            brokenLinks.push({ articleId: article.id, articleTitle: article.title, url, status: res.status });
          }
        } catch (e: any) {
          brokenLinks.push({ 
            articleId: article.id, 
            articleTitle: article.title, 
            url, 
            status: e.response?.status || 'Timeout/Error' 
          });
        }
      }
    }

    return brokenLinks;
  }

  async getEngagementByHour(siteId?: string) {
    const qb = this.articlesRepository
      .createQueryBuilder('article')
      .select("strftime('%H', article.created_at)", 'hour')
      .addSelect('SUM(article.views)', 'views')
      .groupBy("strftime('%H', article.created_at)")
      .orderBy('hour', 'ASC');

    if (siteId) {
      qb.where('article.siteId = :siteId', { siteId });
    }

    const data = await qb.getRawMany();
    return data.map((item) => ({
      hour: parseInt(item.hour, 10),
      views: parseInt(item.views || '0', 10),
    }));
  }

  private async syncToMeilisearch(article: Article) {
    try {
      await this.searchSyncService.syncArticle(article);
    } catch (error) {
      console.error('Meilisearch Sync Error:', error);
    }
  }

  private generateSlug(title: string): string {
    const base = title
      .toLowerCase()
      .trim()
      .replace(/[\u0600-\u06FF]/g, (char) => char.charCodeAt(0).toString(36))
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .substring(0, 50);

    const timestamp = Date.now().toString(36);
    const random = Math.random().toString(36).substring(2, 6);

    return `${base}-${timestamp}-${random}`;
  }

  async getTopArticles(siteId?: string, limit: number = 5) {
    return this.articlesRepository.find({
      where: {
        ...(siteId ? { siteId } : {}),
        status: ArticleStatus.PUBLISHED,
      },
      order: {
        views: 'DESC',
      },
      take: limit,
      relations: ['author', 'tags'],
    });
  }

  async getHeatmapData(siteId?: string) {
    const qb = this.articlesRepository
      .createQueryBuilder('article')
      .select("strftime('%w', article.created_at)", 'day')
      .addSelect("strftime('%H', article.created_at)", 'hour')
      .addSelect('COUNT(article.id)', 'value')
      .groupBy("strftime('%w', article.created_at)")
      .addGroupBy("strftime('%H', article.created_at)")
      .orderBy('hour', 'ASC');

    if (siteId) {
      qb.where('article.siteId = :siteId', { siteId });
    }

    const data = await qb.getRawMany();
    const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    return data.map((item) => ({
      day: days[parseInt(item.day, 10)],
      hour: `${item.hour.toString().padStart(2, '0')}:00`,
      value: parseInt(item.value, 10),
    }));
  }

  async importFromWordPress(
    wpUrl: string,
    username: string,
    appPassword: string,
    siteId: string,
    authorId: string,
  ) {
    if (!siteId) {
      throw new BadRequestException(
        'siteId مطلوب لاستيراد المقالات من WordPress',
      );
    }
    try {
      const auth = Buffer.from(`${username}:${appPassword}`).toString('base64');
      const response = await axios.get(`${wpUrl}/wp-json/wp/v2/posts?_embed`, {
        headers: {
          Authorization: `Basic ${auth}`,
        },
      });

      const posts: WordPressPost[] = response.data;
      const imported = [];

      for (const post of posts) {
        if (!post.title?.rendered) continue;

        const existing = await this.articlesRepository.findOne({
          where: { siteId, title: post.title.rendered },
        });

        if (!existing) {
          const article = this.articlesRepository.create({
            title: post.title.rendered,
            content: post.content?.rendered || '',
            excerpt: post.excerpt?.rendered || '',
            status: ArticleStatus.DRAFT,
            siteId,
            authorId,
            featuredImage:
              post._embedded?.['wp:featuredmedia']?.[0]?.source_url,
            slug: this.generateSlug(post.title.rendered),
          });
          const saved = await this.articlesRepository.save(article);
          imported.push(saved);
        }
      }

      return {
        message: `Successfully imported ${imported.length} articles`,
        count: imported.length,
      };
    } catch (error) {
      throw new InternalServerErrorException(
        `فشل الاستيراد من ووردبريس: ${error.message}`,
      );
    }
  }
}
