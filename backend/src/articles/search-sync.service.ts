import { Injectable, Logger } from '@nestjs/common';
import { MeilisearchService } from '../search/meilisearch.service';
import { Article } from './entities/article.entity';
import { ArticleStatus } from './enums/article-status.enum';

@Injectable()
export class SearchSyncService {
  private readonly logger = new Logger(SearchSyncService.name);

  constructor(private readonly meilisearchService: MeilisearchService) {}

  /**
   * Synchronizes an article with Meilisearch.
   * Only PUBLISHED articles should be publicly searchable,
   * but we might index others for dashboard search with filters.
   */
  async syncArticle(article: Article) {
    try {
      const document = {
        id: article.id,
        title: article.title,
        slug: article.slug,
        excerpt: article.excerpt,
        content: article.content.replace(/<[^>]*>/g, '').substring(0, 5000), // Clean text
        status: article.status,
        siteId: article.siteId,
        authorId: article.authorId,
        authorName: article.author?.fullName || article.authorRef?.name,
        categoryId: article.categoryId,
        categoryName: article.category?.name,
        tags: article.tags?.map((t) => t.name) || [],
        featuredImage: article.featuredImage,
        publishedAt: article.publishedAt
          ? new Date(article.publishedAt).getTime()
          : null,
        createdAt: new Date(article.createdAt).getTime(),
      };

      await this.meilisearchService.addDocuments('articles', [document]);
      this.logger.log(`Synced article ${article.id} to Meilisearch`);
    } catch (error) {
      this.logger.error(`Failed to sync article ${article.id}:`, error.message);
    }
  }

  async removeArticle(articleId: string) {
    try {
      await this.meilisearchService.deleteDocument('articles', articleId);
      this.logger.log(`Removed article ${articleId} from Meilisearch`);
    } catch (error) {
      this.logger.error(
        `Failed to remove article ${articleId}:`,
        error.message,
      );
    }
  }
}
