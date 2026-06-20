import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Article } from './entities/article.entity';
import { ArticleStatus } from './enums/article-status.enum';

@Injectable()
export class RssService {
  constructor(
    @InjectRepository(Article)
    private readonly articlesRepository: Repository<Article>,
  ) {}

  async generateFeed(siteId?: string, categoryId?: string): Promise<string> {
    const query = this.articlesRepository
      .createQueryBuilder('article')
      .leftJoinAndSelect('article.author', 'author')
      .leftJoinAndSelect('article.category', 'category')
      .where('article.status = :status', { status: ArticleStatus.PUBLISHED })
      .orderBy('article.createdAt', 'DESC')
      .limit(20);

    if (siteId) {
      query.andWhere('article.siteId = :siteId', { siteId });
    }

    if (categoryId) {
      query.andWhere('article.categoryId = :categoryId', { categoryId });
    }

    const articles = await query.getMany();

    const siteTitle = 'News Dashboard AI';
    const siteUrl = process.env.FRONTEND_URL || 'http://localhost:3001';
    const siteDesc =
      'المنصة الرائدة لإدارة المحتوى الإخباري المدعوم بالذكاء الاصطناعي';

    let rssContent = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:content="http://purl.org/rss/1.0/modules/content/" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:media="http://search.yahoo.com/mrss/">
  <channel>
    <title>${siteTitle}</title>
    <link>${siteUrl}</link>
    <description>${siteDesc}</description>
    <language>ar</language>
    <lastBuildDate>${new Date().toUTCString()}</lastBuildDate>
    <generator>Antigravity News Engine</generator>
`;

    articles.forEach((article) => {
      const fullImageUrl = article.featuredImage
        ? `${process.env.BACKEND_URL || 'http://localhost:3000'}${article.featuredImage}`
        : '';

      rssContent += `    <item>
      <title><![CDATA[${article.title}]]></title>
      <link>${siteUrl}/articles/${article.id}</link>
      <guid isPermaLink="false">${article.id}</guid>
      <dc:creator><![CDATA[${article.author?.fullName || 'Editorial Team'}]]></dc:creator>
      <category><![CDATA[${article.category?.name || 'General'}]]></category>
      <description><![CDATA[${article.excerpt || ''}]]></description>
      <pubDate>${new Date(article.createdAt).toUTCString()}</pubDate>
      ${fullImageUrl ? `<media:content url="${fullImageUrl}" medium="image" />` : ''}
    </item>
`;
    });

    rssContent += `  </channel>
</rss>`;

    return rssContent;
  }
}
