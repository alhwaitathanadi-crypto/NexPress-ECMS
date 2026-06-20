import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Between } from 'typeorm';
import { Article } from '../articles/entities/article.entity';
import { Subscriber } from '../newsletters/entities/subscriber.entity';
import { Category } from '../categories/entities/category.entity';
import { ArticleView } from '../articles/entities/article-view.entity';
import { ShareEvent } from './entities/share-event.entity';
import { ArticleEngagement } from './entities/article-engagement.entity';

interface RawViewsResult {
  totalViews: string | null;
}

interface RawDateResult {
  date: string;
  views: string;
}

interface RawGrowthResult {
  date: string;
  count: string;
}

interface RawDistributionResult {
  name: string | null;
  count: string;
}

@Injectable()
export class AnalyticsService {
  constructor(
    @InjectRepository(Article)
    private readonly articlesRepository: Repository<Article>,
    @InjectRepository(Subscriber)
    private readonly subscribersRepository: Repository<Subscriber>,
    @InjectRepository(Category)
    private readonly categoriesRepository: Repository<Category>,
    @InjectRepository(ArticleView)
    private readonly viewsRepository: Repository<ArticleView>,
    @InjectRepository(ShareEvent)
    private readonly shareEventsRepository: Repository<ShareEvent>,
    @InjectRepository(ArticleEngagement)
    private readonly engagementRepository: Repository<ArticleEngagement>,
  ) {}

  private isGlobal(siteId?: string): boolean {
    return !siteId || siteId === 'null' || siteId === 'undefined';
  }

  async getOverview(siteId?: string): Promise<{
    totalArticles: number;
    totalSubscribers: number;
    activeSubscribers: number;
    totalViews: number;
  }> {
    const isGlobal = this.isGlobal(siteId);
    const where = isGlobal ? {} : { siteId };
    
    const totalArticles = await this.articlesRepository.count({
      where,
    });
    const totalSubscribers = await this.subscribersRepository.count({
      where,
    });
    const activeSubscribers = await this.subscribersRepository.count({
      where: { ...where, isActive: true },
    });

    const query = this.articlesRepository.createQueryBuilder('article');
    if (!isGlobal) {
      query.where('article.siteId = :siteId', { siteId });
    }
    const viewsResult = await query
      .select('SUM(article.views)', 'totalViews')
      .getRawOne<RawViewsResult>();

    return {
      totalArticles,
      totalSubscribers,
      activeSubscribers,
      totalViews: parseInt(viewsResult?.totalViews || '0', 10),
    };
  }

  async trackView(articleId: string, siteId: string): Promise<void> {
    await this.articlesRepository.increment(
      { id: articleId, siteId },
      'views',
      1,
    );
  }

  async getEngagement(
    siteId?: string,
    days: number = 30,
  ): Promise<{ date: string; views: number }[]> {
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    // Dynamic Tracking from ArticleView (Time-series)
    const query = this.viewsRepository
      .createQueryBuilder('view')
      .select('DATE(view.createdAt)', 'date')
      .addSelect('COUNT(*)', 'views')
      .where('view.createdAt >= :startDate', { startDate });

    if (!this.isGlobal(siteId)) {
      query.andWhere('view.siteId = :siteId', { siteId });
    }

    const viewsByDate = await query
      .groupBy('date')
      .orderBy('date', 'ASC')
      .getRawMany<RawDateResult>();

    return viewsByDate.map((v) => ({
      date: v.date,
      views: parseInt(v.views, 10),
    }));
  }

  async getGrowth(
    siteId?: string,
    days: number = 30,
  ): Promise<{ date: string; count: number }[]> {
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    const query = this.subscribersRepository
      .createQueryBuilder('subscriber')
      .select('DATE(subscriber.subscribedAt)', 'date')
      .addSelect('COUNT(*)', 'count')
      .where('subscriber.subscribedAt >= :startDate', { startDate });

    if (!this.isGlobal(siteId)) {
      query.andWhere('subscriber.siteId = :siteId', { siteId });
    }

    const growth = await query
      .groupBy('date')
      .orderBy('date', 'ASC')
      .getRawMany<RawGrowthResult>();

    return growth.map((g) => ({
      date: g.date,
      count: parseInt(g.count, 10),
    }));
  }

  async getCategoryDistribution(
    siteId?: string,
  ): Promise<{ name: string; count: number }[]> {
    const query = this.articlesRepository
      .createQueryBuilder('article')
      .leftJoin('article.category', 'category')
      .select('category.name', 'name')
      .addSelect('COUNT(*)', 'count');

    if (!this.isGlobal(siteId)) {
      query.where('article.siteId = :siteId', { siteId });
    }

    const distribution = await query
      .groupBy('category.name')
      .getRawMany<RawDistributionResult>();

    return distribution.map((d) => ({
      name: d.name || 'Uncategorized',
      count: parseInt(d.count, 10),
    }));
  }

  async getTopArticles(siteId?: string, limit: number = 5) {
    const isGlobal = this.isGlobal(siteId);
    return this.articlesRepository.find({
      where: isGlobal ? {} : { siteId },
      order: { views: 'DESC' },
      take: limit,
      relations: ['category'],
    });
  }

  async getDeviceDistribution(siteId?: string) {
    const isGlobal = this.isGlobal(siteId);
    const query = this.viewsRepository.createQueryBuilder('view');
    if (!isGlobal) {
      query.where('view.siteId = :siteId', { siteId });
    }
    const data = await query
      .select("view.metadata->>'device'", 'device')
      .addSelect('COUNT(*)', 'count')
      .groupBy('device')
      .getRawMany();

    return data.map((d) => ({
      name: d.device || 'desktop',
      value: parseInt(d.count, 10),
    }));
  }

  async getReferrerDistribution(siteId?: string) {
    const isGlobal = this.isGlobal(siteId);
    const query = this.viewsRepository.createQueryBuilder('view');
    if (!isGlobal) {
      query.where('view.siteId = :siteId', { siteId });
    }
    const data = await query
      .select('view.referrer', 'referrer')
      .addSelect('COUNT(*)', 'count')
      .andWhere('view.referrer IS NOT NULL')
      .groupBy('referrer')
      .orderBy('count', 'DESC')
      .limit(5)
      .getRawMany();

    return data.map((d) => ({
      name: this.simplifyReferrer(d.referrer),
      value: parseInt(d.count, 10),
    }));
  }

  async getArticlePerformance(articleId: string, siteId: string) {
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - 30); // Use 30 days for detail page

    const article = await this.articlesRepository.findOne({
      where: { id: articleId, siteId },
      relations: ['author', 'authorRef', 'category'],
    });

    if (!article) return null;

    // 1. View Trends (Daily)
    const views = await this.viewsRepository
      .createQueryBuilder('view')
      .select('DATE(view.createdAt)', 'date')
      .addSelect('COUNT(*)', 'count')
      .where('view.articleId = :articleId', { articleId })
      .andWhere('view.siteId = :siteId', { siteId })
      .andWhere('view.createdAt >= :startDate', { startDate })
      .groupBy('date')
      .orderBy('date', 'ASC')
      .getRawMany();

    // 2. Shares by Platform
    const shares = await this.shareEventsRepository
      .createQueryBuilder('share')
      .select('share.platform', 'name')
      .addSelect('COUNT(*)', 'value')
      .where('share.articleId = :articleId', { articleId })
      .andWhere('share.siteId = :siteId', { siteId })
      .groupBy('share.platform')
      .getRawMany();

    // 3. Engagement (Average Time, Scroll Depth)
    const engagementStats = await this.engagementRepository
      .createQueryBuilder('engage')
      .select('AVG(engage.timeOnPage)', 'avgTime')
      .addSelect('COUNT(*)', 'totalSessions')
      .where('engage.articleId = :articleId', { articleId })
      .andWhere('engage.siteId = :siteId', { siteId })
      .getRawOne();

    const scrollDepth = await this.engagementRepository
      .createQueryBuilder('engage')
      .select('engage.maxScrollDepth', 'depth')
      .addSelect('COUNT(*)', 'count')
      .where('engage.articleId = :articleId', { articleId })
      .andWhere('engage.siteId = :siteId', { siteId })
      .groupBy('engage.maxScrollDepth')
      .getRawMany();

    // 4. Referrers
    const referrers = await this.viewsRepository
      .createQueryBuilder('view')
      .select('view.referrer', 'referrer')
      .addSelect('COUNT(*)', 'count')
      .where('view.articleId = :articleId', { articleId })
      .andWhere('view.siteId = :siteId', { siteId })
      .andWhere('view.referrer IS NOT NULL')
      .groupBy('referrer')
      .orderBy('count', 'DESC')
      .limit(5)
      .getRawMany();

    return {
      metadata: {
        id: article.id,
        title: article.title,
        author:
          article.author?.fullName || article.authorRef?.name || 'فريق التحرير',
        category: article.category?.name,
        publishedAt: article.publishedAt,
        views: article.views,
      },
      engagement: {
        avgTime: Math.round(parseFloat(engagementStats?.avgTime || '0')),
        totalSessions: parseInt(engagementStats?.totalSessions || '0', 10),
        scrollDepth: scrollDepth.map((s) => ({
          depth: parseInt(s.depth, 10),
          count: parseInt(s.count, 10),
        })),
      },
      trends: {
        views: views.map((v) => ({
          date: v.date,
          count: parseInt(v.count, 10),
        })),
      },
      shares: shares.map((s) => ({
        name: s.name,
        value: parseInt(s.value, 10),
      })),
      referrers: referrers.map((r) => ({
        name: this.simplifyReferrer(r.referrer),
        value: parseInt(r.count, 10),
      })),
    };
  }

  async trackShare(articleId: string, siteId: string, platform: string) {
    const share = this.shareEventsRepository.create({
      articleId,
      siteId,
      platform,
    });
    return this.shareEventsRepository.save(share);
  }

  async trackEngagement(
    articleId: string,
    siteId: string,
    data: { scrollDepth?: number; readTime?: number; visitorId?: string },
  ) {
    // Basic engagement tracking: update max scroll depth for a session
    let engagement = await this.engagementRepository.findOne({
      where: {
        articleId,
        visitorId: data.visitorId || 'anonymous',
      },
    });

    if (!engagement) {
      engagement = this.engagementRepository.create({
        articleId,
        siteId,
        visitorId: data.visitorId || 'anonymous',
        maxScrollDepth: data.scrollDepth || 0,
        timeOnPage: data.readTime || 0,
      });
    } else {
      if (data.scrollDepth && data.scrollDepth > engagement.maxScrollDepth) {
        engagement.maxScrollDepth = data.scrollDepth;
      }
      if (data.readTime) {
        engagement.timeOnPage += data.readTime;
      }
    }

    return this.engagementRepository.save(engagement);
  }

  private simplifyReferrer(url: string): string {
    try {
      const domain = new URL(url).hostname;
      if (domain.includes('google')) return 'Google';
      if (domain.includes('facebook') || domain.includes('fb.me'))
        return 'Facebook';
      if (domain.includes('twitter') || domain.includes('t.co'))
        return 'Twitter';
      if (domain.includes('whatsapp')) return 'WhatsApp';
      return domain;
    } catch {
      return 'Direct/Other';
    }
  }
}
