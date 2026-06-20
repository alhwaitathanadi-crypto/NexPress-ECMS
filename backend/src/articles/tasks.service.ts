import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, LessThanOrEqual } from 'typeorm';
import { Article } from './entities/article.entity';
import { ArticleStatus } from './enums/article-status.enum';

@Injectable()
export class TasksService {
  private readonly logger = new Logger(TasksService.name);

  constructor(
    @InjectRepository(Article)
    private readonly articleRepository: Repository<Article>,
  ) {}

  @Cron(CronExpression.EVERY_MINUTE)
  async handleCron() {
    this.logger.debug('Running scheduled articles check limit.');

    // Find articles that are marked for scheduling and the time has passed
    const now = new Date();
    const articlesToPublish = await this.articleRepository.find({
      where: {
        status: ArticleStatus.APPROVED, // Only approve articles can be auto-published
        scheduledFor: LessThanOrEqual(now),
      },
    });

    if (articlesToPublish.length > 0) {
      for (const article of articlesToPublish) {
        article.status = ArticleStatus.PUBLISHED;
        article.scheduledFor = null as any; // Clear the scheduling flag
        await this.articleRepository.save(article);
        this.logger.log(`Auto-published scheduled article: ${article.id}`);
      }
    }
  }
}
