import { Injectable, Logger, Inject } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Article } from '../articles/entities/article.entity';
import { User } from '../users/entities/user.entity';
import { Asset } from '../media/entities/asset.entity';
import { Tag } from '../tags/entities/tag.entity';
import { SearchResults } from './interfaces/search-results.interface';
import { MeilisearchService } from './meilisearch.service';
import { CACHE_MANAGER } from '@nestjs/cache-manager';
import type { Cache } from 'cache-manager';
import { ArticleStatus } from '../articles/enums/article-status.enum';

@Injectable()
export class SearchService {
  private readonly logger = new Logger(SearchService.name);

  constructor(
    @InjectRepository(Article)
    private articlesRepository: Repository<Article>,
    @InjectRepository(User)
    private usersRepository: Repository<User>,
    @InjectRepository(Asset)
    private assetsRepository: Repository<Asset>,
    @InjectRepository(Tag)
    private tagsRepository: Repository<Tag>,
    private meiliService: MeilisearchService,
    @Inject(CACHE_MANAGER) private cacheManager: Cache,
  ) {}

  async unifiedSearch(
    query: string,
    siteId?: string,
    startDate?: string,
    endDate?: string,
    isPublic: boolean = false,
  ): Promise<SearchResults> {
    if (!query || query.trim().length < 2) {
      return { articles: [], authors: [], media: [], tags: [] };
    }

    try {
      // 1. Try Meilisearch first with Highlighting & Public filtering
      const filterSegments: string[] = [];
      if (siteId) filterSegments.push(`siteId = ${siteId}`);
      if (isPublic) filterSegments.push(`status = ${ArticleStatus.PUBLISHED}`);

      const meiliArticles = await this.meiliService.search('articles', query, {
        filter:
          filterSegments.length > 0 ? filterSegments.join(' AND ') : undefined,
        limit: 12,
        attributesToHighlight: ['title', 'excerpt'],
        highlightPreTag: '<mark class="search-highlight">',
        highlightPostTag: '</mark>',
        attributesToCrop: ['excerpt'],
        cropLength: 50,
      });

      // Track search for trending analytics
      await this.trackSearch(
        query,
        siteId || 'global',
        meiliArticles.hits.length,
      );

      if (meiliArticles.hits.length > 0) {
        this.logger.log(
          `Meilisearch returned ${meiliArticles.hits.length} hits`,
        );

        // Map results and handle premium content masking for public search
        const articles = meiliArticles.hits.map((hit: any) => {
          const isPremium = hit.isPremium;
          // Frontend should handle the masking, but we help here
          return {
            ...hit,
            content: isPublic && isPremium ? null : hit.content,
            _formatted: hit._formatted,
          };
        });

        return {
          articles: articles as any,
          authors: [],
          media: [],
          tags: [],
        };
      }
    } catch (error) {
      this.logger.warn('Meilisearch query failed, falling back to DB Search');
    }

    // 2. Fallback to DB ILIKE Search if Meilisearch fails or returns no hits
    const searchTerm = `%${query}%`;
    const articlesQb = this.articlesRepository
      .createQueryBuilder('article')
      .leftJoinAndSelect('article.author', 'author')
      .where(
        '(article.title LIKE :term OR article.content LIKE :term OR article.excerpt LIKE :term)',
        { term: searchTerm },
      );

    if (siteId) articlesQb.andWhere('article.siteId = :siteId', { siteId });
    if (isPublic) {
      articlesQb.andWhere('article.status = :status', {
        status: ArticleStatus.PUBLISHED,
      });
    }
    if (startDate)
      articlesQb.andWhere('article.createdAt >= :startDate', {
        startDate: new Date(startDate),
      });
    if (endDate)
      articlesQb.andWhere('article.createdAt <= :endDate', {
        endDate: new Date(endDate),
      });

    const [articles, authors, media, tags] = await Promise.all([
      articlesQb.limit(10).getMany(),
      this.usersRepository
        .createQueryBuilder('u')
        .where('u.fullName LIKE :term', { term: searchTerm })
        .limit(5)
        .getMany(),
      this.assetsRepository
        .createQueryBuilder('a')
        .where('(a.filename LIKE :term OR a.altText LIKE :term)', {
          term: searchTerm,
        })
        .limit(10)
        .getMany(),
      this.tagsRepository
        .createQueryBuilder('t')
        .where('t.name LIKE :term', { term: searchTerm })
        .limit(10)
        .getMany(),
    ]);

    return { articles, authors, media: media as any, tags };
  }

  /**
   * Track searches for trending analysis and content gap identification
   */
  async trackSearch(query: string, siteId: string, resultsCount: number) {
    try {
      const store = (this.cacheManager as any).store;
      const redis = store?.client;
      if (redis && typeof redis.zIncrBy === 'function') {
        const key = `trending_searches:${siteId}`;
        await redis.zIncrBy(key, 1, query.trim().toLowerCase());
      }

      if (resultsCount === 0) {
        this.logger.debug(
          `Empty search recorded for: "${query}" at site ${siteId}`,
        );
        // Here we could store empty searches in a separate Redis key or DB table
        const emptyKey = `empty_searches:${siteId}`;
        if (redis && typeof redis.sAdd === 'function') {
          await redis.sAdd(emptyKey, query.trim().toLowerCase());
        }
      }
    } catch (error) {
      this.logger.error('Failed to track search analytics', error.stack);
    }
  }

  async getTrendingSearches(
    siteId: string,
    limit: number = 5,
  ): Promise<string[]> {
    try {
      const store = (this.cacheManager as any).store;
      const redis = store?.client;
      if (redis && typeof redis.zRangeWithScores === 'function') {
        const key = `trending_searches:${siteId}`;
        const results = await redis.zRangeWithScores(key, 0, limit - 1, {
          REV: true,
        });
        return results.map((r: any) => r.value);
      }
    } catch (e) {
      return [];
    }
    return [];
  }
}
