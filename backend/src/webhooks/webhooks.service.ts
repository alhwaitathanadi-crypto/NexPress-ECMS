import { Injectable, Logger } from '@nestjs/common';
import axios from 'axios';

@Injectable()
export class WebhooksService {
  private readonly logger = new Logger(WebhooksService.name);

  async trigger(url: string, payload: any) {
    try {
      const response = await axios.post(url, payload, {
        timeout: 5000,
        headers: {
          'Content-Type': 'application/json',
          'User-Agent': 'NexPress-Webhook-Engine/1.0',
        },
      });
      this.logger.log(`[Webhook] Success: ${url} (Status: ${response.status})`);
      return { success: true, status: response.status };
    } catch (error: any) {
      this.logger.error(`[Webhook] Failed: ${url}`, error?.message);
      return { success: false, error: error?.message };
    }
  }

  async triggerZapier(url: string, article: any) {
    // Zapier likes flat structures or specific nested ones
    const payload = {
      id: article.id,
      title: article.title,
      slug: article.slug,
      excerpt: article.excerpt,
      featured_image: article.featuredImage,
      published_at: article.publishedAt || new Date().toISOString(),
      author_name: article.author?.fullName || 'NexPress Editor',
      site_id: article.siteId,
    };
    return this.trigger(url, payload);
  }

  async triggerGA4Event(
    measurementId: string,
    apiSecret: string,
    eventName: string,
    params: any,
  ) {
    const url = `https://www.google-analytics.com/mp/collect?measurement_id=${measurementId}&api_secret=${apiSecret}`;
    const payload = {
      client_id: 'nexpress_saas_engine',
      events: [
        {
          name: eventName,
          params: params,
        },
      ],
    };
    return this.trigger(url, payload);
  }
}
