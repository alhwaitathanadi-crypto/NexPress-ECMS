import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as nodemailer from 'nodemailer';
import { Subscriber } from './entities/subscriber.entity';
import { NewslettersTemplatesService } from './newsletters-templates.service';
import {
  NewsletterCampaign,
  CampaignStatus,
} from './entities/newsletter-campaign.entity';
import { ArticleStatus } from '../articles/enums/article-status.enum';
import { AIService } from '../ai/ai.service';
import { ArticlesService } from '../articles/articles.service';
import { ConfigService } from '@nestjs/config';
import { DispatcherService } from './dispatcher.service';
import { Resend } from 'resend';

@Injectable()
export class NewslettersService {
  private resend: Resend;

  constructor(
    @InjectRepository(Subscriber)
    private subscribersRepository: Repository<Subscriber>,
    @InjectRepository(NewsletterCampaign)
    private campaignsRepository: Repository<NewsletterCampaign>,
    private templatesService: NewslettersTemplatesService,
    private aiService: AIService,
    private articlesService: ArticlesService,
    private configService: ConfigService,
    private dispatcherService: DispatcherService,
  ) {
    this.resend = new Resend(
      this.configService.get('RESEND_API_KEY') || 're_dummy_for_init',
    );
  }

  // ---- Subscribers ----
  async subscribe(email: string, siteId: string): Promise<Subscriber> {
    const existing = await this.subscribersRepository.findOne({
      where: { email, siteId },
    });
    if (existing) {
      if (!existing.isActive) {
        existing.isActive = true;
        return this.subscribersRepository.save(existing);
      }
      throw new ConflictException(
        'البريد الإلكتروني مشتَرك بالفعل في هذا الموقع',
      );
    }

    const subscriber = this.subscribersRepository.create({
      email,
      siteId,
      channels: ['email'], // Default to email
      preferences: {
        categories: [],
        format: 'detailed',
        language: 'ar',
      },
    });
    return this.subscribersRepository.save(subscriber);
  }

  async updatePreferences(
    id: string,
    siteId: string,
    data: Partial<Subscriber>,
  ): Promise<Subscriber> {
    const subscriber = await this.subscribersRepository.findOne({
      where: { id, siteId },
    });
    if (!subscriber) throw new NotFoundException('المشترك غير موجود');

    Object.assign(subscriber, data);
    return this.subscribersRepository.save(subscriber);
  }

  async updatePushSubscription(
    id: string,
    siteId: string,
    subscription: any,
  ): Promise<void> {
    await this.subscribersRepository.update(
      { id, siteId },
      {
        pushSubscription: subscription,
        channels: ['email', 'push'], // Auto-enable push if subscribed
      },
    );
  }

  async unsubscribe(email: string, siteId: string): Promise<void> {
    const subscriber = await this.subscribersRepository.findOne({
      where: { email, siteId },
    });
    if (subscriber) {
      subscriber.isActive = false;
      await this.subscribersRepository.save(subscriber);
    }
  }

  async getAllSubscribers(siteId?: string): Promise<Subscriber[]> {
    return this.subscribersRepository.find({
      where: siteId ? { siteId } : {},
      order: { subscribedAt: 'DESC' },
    });
  }

  // ---- Campaigns ----
  async createCampaign(
    subject: string,
    content: string,
    authorId: string,
    siteId: string,
    designConfig?: any,
    scheduledFor?: string,
  ): Promise<NewsletterCampaign> {
    let htmlContent = content;

    // If we have a designConfig (blocks), generate MJML and render to HTML
    if (designConfig && designConfig.blocks) {
      const mjml = this.templatesService.generateMJML(designConfig);
      const rendered = this.templatesService.renderMJML(mjml);
      htmlContent = rendered.html;
    }

    try {
      const campaign = this.campaignsRepository.create({
        subject,
        content,
        designConfig,
        htmlContent,
        authorId,
        siteId,
        scheduledFor: scheduledFor ? new Date(scheduledFor) : undefined,
        status: scheduledFor ? CampaignStatus.SCHEDULED : CampaignStatus.DRAFT,
      });
      const saved = await this.campaignsRepository.save(campaign);
      return saved;
    } catch (dbError) {
      console.error(`[NewslettersService] Database Save Error:`, dbError);
      throw dbError;
    }
  }

  async getCampaigns(siteId?: string): Promise<NewsletterCampaign[]> {
    return this.campaignsRepository.find({
      where: siteId ? { siteId } : {},
      order: { createdAt: 'DESC' },
      relations: ['author'],
    });
  }

  async sendCampaign(id: string, siteId: string): Promise<NewsletterCampaign> {
    const campaign = await this.campaignsRepository.findOne({
      where: { id, siteId },
    });
    if (!campaign) {
      throw new NotFoundException('الحملة غير موجودة');
    }

    const subscribers = await this.subscribersRepository.query(
      'SELECT id, email, is_active as "isActive", site_id as "siteId" FROM subscribers WHERE is_active = true AND site_id = $1',
      [siteId],
    );

    if (subscribers.length === 0) {
      throw new ConflictException('لا يوجد مشتركون نشطون لإرسال النشرة لهم');
    }

    campaign.status = CampaignStatus.SENDING;
    await this.campaignsRepository.save(campaign);

    try {
      // Use the new DispatcherService for multi-channel delivery
      await this.dispatcherService.dispatch(campaign, subscribers);

      campaign.status = CampaignStatus.SENT;
      campaign.sentCount = subscribers.length;
      campaign.sentAt = new Date();
    } catch (error) {
      console.error('Campaign dispatch failed', error);
      campaign.status = CampaignStatus.FAILED;
    }

    return this.campaignsRepository.save(campaign);
  }

  async generateAIDigest(
    siteId: string,
    authorId: string,
  ): Promise<NewsletterCampaign> {
    // 1. Fetch recent articles
    const recentArticles = await this.articlesService.findAll(
      {
        status: ArticleStatus.PUBLISHED,
        limit: 5,
      },
      siteId,
    );

    if (recentArticles.items.length === 0) {
      throw new ConflictException('لا توجد مقالات كافية لإنشاء نشرة إخبارية');
    }

    // 2. Generate AI Summary/Introduction
    const articlesData = recentArticles.items.map((a) => ({
      title: a.title,
      excerpt: a.excerpt || a.content.substring(0, 150),
    }));

    const aiIntroduction =
      await this.aiService.generateNewsletterDigest(articlesData);

    // 3. Construct Campaign Content (HTML)
    const subject = `موجز نكست بريس: أهم أخبار الأسبوع`;
    let content = `<h2>${subject}</h2><p>${aiIntroduction}</p><hr/>`;

    recentArticles.items.forEach((article) => {
      content += `
        <div style="margin-bottom: 20px;">
          <h3><a href="${this.configService.get('FRONTEND_URL')}/articles/${article.slug}">${article.title}</a></h3>
          <p>${article.excerpt || ''}</p>
        </div>
      `;
    });

    // 4. Create Campaign
    return this.createCampaign(
      subject,
      content,
      authorId,
      siteId,
      null, // No design config for auto-digest for now
    );
  }
}
