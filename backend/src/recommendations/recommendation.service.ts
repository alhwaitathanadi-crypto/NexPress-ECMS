import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, MoreThan, In } from 'typeorm';
import { Article } from '../articles/entities/article.entity';
import { UserPreference } from '../users/entities/user-preference.entity';
import { ArticleStatus } from '../articles/enums/article-status.enum';

@Injectable()
export class RecommendationService {
  constructor(
    @InjectRepository(Article)
    private readonly articleRepository: Repository<Article>,
    @InjectRepository(UserPreference)
    private readonly userPreferenceRepository: Repository<UserPreference>,
  ) {}

  /**
   * Get trending articles based on views in the last 24 hours
   * Note: In a real production system, we would track views-per-hour in a separate table.
   * For this implementation, we use overall views and filter by recent publication.
   */
  async getTrending(limit: number = 6) {
    return this.articleRepository.find({
      where: {
        status: ArticleStatus.PUBLISHED,
        publishedAt: MoreThan(new Date(Date.now() - 24 * 60 * 60 * 1000)), // Published in last 24h
      },
      order: {
        views: 'DESC',
      },
      take: limit,
      relations: ['author', 'category'],
    });
  }

  /**
   * Get personalized recommendations for a user based on their preferences
   */
  async getPersonalized(userId: string, limit: number = 6) {
    const preferences = await this.userPreferenceRepository.find({
      where: { userId },
      order: { viewCount: 'DESC' },
      take: 3, // Top 3 categories
    });

    if (preferences.length === 0) {
      return this.getTrending(limit);
    }

    const categoryIds = preferences.map((p) => p.categoryId);

    return this.articleRepository.find({
      where: {
        status: ArticleStatus.PUBLISHED,
        categoryId: In(categoryIds),
      },
      order: {
        publishedAt: 'DESC',
      },
      take: limit,
      relations: ['author', 'category'],
    });
  }

  /**
   * Get similar articles based on category
   */
  async getSimilar(articleId: string, limit: number = 4) {
    const article = await this.articleRepository.findOne({
      where: { id: articleId },
    });

    if (!article || !article.categoryId) return [];

    return this.articleRepository
      .find({
        where: {
          status: ArticleStatus.PUBLISHED,
          categoryId: article.categoryId,
        },
        order: {
          publishedAt: 'DESC',
        },
        take: limit + 1, // +1 in case we find the same article
        relations: ['author', 'category'],
      })
      .then((articles) =>
        articles.filter((a) => a.id !== articleId).slice(0, limit),
      );
  }

  /**
   * Track user view behavior
   */
  async trackView(userId: string, categoryId: string) {
    if (!userId || !categoryId) return;

    let pref = await this.userPreferenceRepository.findOne({
      where: { userId, categoryId },
    });

    if (!pref) {
      pref = this.userPreferenceRepository.create({
        userId,
        categoryId,
        viewCount: 1,
      });
    } else {
      pref.viewCount += 1;
      pref.lastVisitedAt = new Date();
    }

    return this.userPreferenceRepository.save(pref);
  }
}
