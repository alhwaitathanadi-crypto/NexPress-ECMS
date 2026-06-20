import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { TwitterApi } from 'twitter-api-v2';
import axios from 'axios';
import { SitesService } from '../sites/sites.service';

@Injectable()
export class SocialService {
  private readonly logger = new Logger(SocialService.name);

  constructor(
    private configService: ConfigService,
    private sitesService: SitesService,
  ) {}

  private async getSiteTokens(siteId: string) {
    const site = await this.sitesService.findOne(siteId);
    return site?.settings?.apiKeys || {};
  }

  async postToX(
    siteId: string,
    article: { title: string; slug: string; excerpt?: string },
  ) {
    const tokens = await this.getSiteTokens(siteId);

    const apiKey =
      tokens.twitterApiKey || this.configService.get<string>('TWITTER_API_KEY');
    const apiKeySecret =
      tokens.twitterApiKeySecret ||
      this.configService.get<string>('TWITTER_API_KEY_SECRET');
    const accessToken =
      tokens.twitterAccessToken ||
      this.configService.get<string>('TWITTER_ACCESS_TOKEN');
    const accessSecret =
      tokens.twitterAccessTokenSecret ||
      this.configService.get<string>('TWITTER_ACCESS_SECRET');

    const siteUrl =
      this.configService.get<string>('SITE_URL') ||
      'https://news-dashboard.com';
    const articleUrl = `${siteUrl}/articles/${article.slug}`;
    const postContent = `${article.title}\n\n${article.excerpt ? article.excerpt.substring(0, 100) + '...' : ''}\n\n${articleUrl}`;

    if (!accessToken || !accessSecret || !apiKey || !apiKeySecret) {
      this.logger.warn(
        `[X] Site ${siteId}: Missing API credentials — skipping real post.`,
      );
      console.log(`>>> X POST (MOCKED) [Site ${siteId}]: "${postContent}"`);
      return { success: true, platform: 'X', mocked: true };
    }

    try {
      const client = new TwitterApi({
        appKey: apiKey,
        appSecret: apiKeySecret,
        accessToken,
        accessSecret,
      });
      const result = await client.v2.tweet(postContent);
      this.logger.log(`[X] Site ${siteId} Posted: ${result.data.id}`);
      return { success: true, platform: 'X', postId: result.data.id };
    } catch (error) {
      this.logger.error(`[X] Site ${siteId} Post failed:`, error?.message);
      return { success: false, platform: 'X', error: error?.message };
    }
  }

  async postToFacebook(
    siteId: string,
    article: {
      title: string;
      slug: string;
      excerpt?: string;
    },
  ) {
    const tokens = await this.getSiteTokens(siteId);

    const pageId =
      tokens.facebookPageId ||
      this.configService.get<string>('FACEBOOK_PAGE_ID');
    const accessToken =
      tokens.facebookAccessToken ||
      this.configService.get<string>('FACEBOOK_PAGE_ACCESS_TOKEN');

    const siteUrl =
      this.configService.get<string>('SITE_URL') ||
      'https://news-dashboard.com';
    const articleUrl = `${siteUrl}/articles/${article.slug}`;
    const message = `${article.title}\n\n${article.excerpt || ''}\n\n${articleUrl}`;

    if (!pageId || !accessToken) {
      this.logger.warn(
        `[Facebook] Site ${siteId}: Missing credentials — skipping real post.`,
      );
      console.log(`>>> FACEBOOK POST (MOCKED) [Site ${siteId}]: "${message}"`);
      return { success: true, platform: 'Facebook', mocked: true };
    }

    try {
      const response = await axios.post(
        `https://graph.facebook.com/${pageId}/feed`,
        { message, link: articleUrl, access_token: accessToken },
      );
      this.logger.log(`[Facebook] Site ${siteId} Posted: ${response.data.id}`);
      return { success: true, platform: 'Facebook', postId: response.data.id };
    } catch (error) {
      this.logger.error(
        `[Facebook] Site ${siteId} Post failed:`,
        error?.message,
      );
      return { success: false, platform: 'Facebook', error: error?.message };
    }
  }

  async postToAll(
    siteId: string,
    article: { title: string; slug: string; excerpt?: string },
  ) {
    const results = await Promise.allSettled([
      this.postToX(siteId, article),
      this.postToFacebook(siteId, article),
    ]);
    return results;
  }
}
