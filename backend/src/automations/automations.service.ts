import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { ArticlesService } from '../articles/articles.service';
import { AIService } from '../ai/ai.service';
import { NewslettersService } from '../newsletters/newsletters.service';
import { SitesService } from '../sites/sites.service';
import { ArticleStatus } from '../articles/enums/article-status.enum';

@Injectable()
export class AutomationsService {
  private readonly logger = new Logger(AutomationsService.name);

  constructor(
    private articlesService: ArticlesService,
    private aiService: AIService,
    private newslettersService: NewslettersService,
    private sitesService: SitesService,
  ) {}

  // Run at 8:00 AM every day
  @Cron(CronExpression.EVERY_DAY_AT_8AM)
  async handleDailyBrief() {
    this.logger.log('Starting AI Daily Brief automation for all sites...');
    const sites = await this.sitesService.findAll();

    for (const site of sites) {
      try {
        await this.generateAndSendDailyBrief(site.id);
      } catch (error) {
        this.logger.error(
          `Failed to process Daily Brief for site ${site.id}:`,
          error.message,
        );
      }
    }
  }

  async generateAndSendDailyBrief(siteId: string) {
    // 1. Fetch articles from last 24 hours
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);

    const { items: recentArticles } = await this.articlesService.findAll(
      {
        status: ArticleStatus.PUBLISHED,
        dateFrom: yesterday.toISOString(),
        sortBy: 'views',
        sortOrder: 'DESC',
      },
      siteId,
    );

    if (recentArticles.length === 0) {
      this.logger.log(
        `[Site ${siteId}] No new articles in the last 24h. Skipping Daily Brief.`,
      );
      return;
    }

    // Take top 5 articles
    const topArticles = recentArticles.slice(0, 5);
    const context = topArticles
      .map(
        (a, i) =>
          `${i + 1}. ${a.title}: ${a.excerpt || a.content.substring(0, 200)}`,
      )
      .join('\n\n');

    // 2. Generate AI Summary using Gemini
    this.logger.log(
      `[Site ${siteId}] Generating summary for ${topArticles.length} articles...`,
    );
    const prompt = `You are an expert news editor. Below is a list of the top articles published today. 
    Write a professional and engaging "Daily Brief" newsletter content that summarizes these articles. 
    Format the output as a set of blocks suitable for a newsletter. 
    Make it concise, informative, and encourage readers to click the links.
    The response should be in the same language as the articles (likely Arabic or English).
    
    Articles Data:
    ${context}`;

    const aiSummary = await this.aiService.summarize(prompt); // Reusing summarize for now

    // 3. Create Newsletter Campaign
    const subject = `Daily Brief: ${new Date().toLocaleDateString()} - ${topArticles[0].title}`;

    const campaign = await this.newslettersService.createCampaign(
      subject,
      aiSummary,
      'ab8d7bcb-557d-4f28-8b7d-bd1b2223db72', // Use the site admin/owner ID
      siteId,
      {
        blocks: [
          {
            type: 'heading',
            content: siteId.toUpperCase() + ' DAILY BRIEF',
            align: 'center',
          },
          {
            type: 'text',
            content: aiSummary,
          },
          {
            type: 'button',
            content: 'Read Full Articles',
            url: 'https://' + siteId + '.nexpress.io',
          },
        ],
      },
    );

    // 4. Send Campaign
    this.logger.log(
      `[Site ${siteId}] Daily Brief campaign created: ${campaign.id}. Dispatching...`,
    );
    await this.newslettersService.sendCampaign(campaign.id, siteId);
  }
}
