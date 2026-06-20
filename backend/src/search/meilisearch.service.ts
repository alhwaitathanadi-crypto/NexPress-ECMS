import { Injectable, OnModuleInit, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { MeiliSearch, Index } from 'meilisearch';

@Injectable()
export class MeilisearchService implements OnModuleInit {
  private client: MeiliSearch;
  private readonly logger = new Logger(MeilisearchService.name);

  constructor(private configService: ConfigService) {
    const host =
      this.configService.get<string>('MEILISEARCH_HOST') ||
      'http://localhost:7700';
    const apiKey = this.configService.get<string>('MEILISEARCH_API_KEY');

    this.client = new MeiliSearch({
      host,
      apiKey,
    });
  }

  async onModuleInit() {
    try {
      // Test connection
      await this.client.health();
      this.logger.log('Meilisearch client initialized successfully');

      // Ensure indices exist and are configured
      await this.setupIndices();
    } catch (error) {
      this.logger.error('Failed to connect to Meilisearch:', error.message);
    }
  }

  private async setupIndices() {
    const indices = ['articles', 'users', 'tags'];
    for (const indexUid of indices) {
      try {
        await this.client.getIndex(indexUid);
      } catch (e) {
        await this.client.createIndex(indexUid, { primaryKey: 'id' });
        this.logger.log(`Created Meilisearch index: ${indexUid}`);
      }
    }

    // Configure Articles index for better search (Arabic Optimized)
    await this.client.index('articles').updateSettings({
      searchableAttributes: ['title', 'excerpt', 'content', 'tags'],
      filterableAttributes: ['category', 'author', 'status', 'siteId', 'tags'],
      rankingRules: [
        'words',
        'typo',
        'proximity',
        'attribute',
        'sort',
        'exactness',
        'publishedAt:desc',
      ],
      typoTolerance: {
        enabled: true,
        minWordSizeForTypos: {
          oneTypo: 4,
          twoTypos: 8,
        },
      },
    });
  }

  async addDocuments(indexUid: string, documents: any[]) {
    try {
      const index = this.client.index(indexUid);
      return await index.addDocuments(documents);
    } catch (error) {
      this.logger.error(
        `Error adding documents to ${indexUid}:`,
        error.message,
      );
    }
  }

  async deleteDocument(indexUid: string, documentId: string) {
    try {
      const index = this.client.index(indexUid);
      return await index.deleteDocument(documentId);
    } catch (error) {
      this.logger.error(
        `Error deleting document ${documentId} from ${indexUid}:`,
        error.message,
      );
    }
  }

  async search(indexUid: string, query: string, options: any = {}) {
    try {
      const index = this.client.index(indexUid);
      return await index.search(query, options);
    } catch (error) {
      this.logger.error(`Search error in ${indexUid}:`, error.message);
      return { hits: [] };
    }
  }

  getClient() {
    return this.client;
  }
}
