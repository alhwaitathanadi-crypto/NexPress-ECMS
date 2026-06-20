import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { NewslettersService } from './newsletters.service';
import { NewslettersTemplatesService } from './newsletters-templates.service';
import { NewslettersController } from './newsletters.controller';
import { Subscriber } from './entities/subscriber.entity';
import { NewsletterCampaign } from './entities/newsletter-campaign.entity';
import { UsersModule } from '../users/users.module';
import { AIModule } from '../ai/ai.module';
import { ArticlesModule } from '../articles/articles.module';
import { AnalyticsService } from './analytics.service';
import { DispatcherService } from './dispatcher.service';
import { NewslettersAnalyticsController } from './newsletters-analytics.controller';

@Module({
  imports: [
    TypeOrmModule.forFeature([Subscriber, NewsletterCampaign]),
    UsersModule,
    AIModule,
    ArticlesModule,
  ],
  controllers: [NewslettersController, NewslettersAnalyticsController],
  providers: [
    NewslettersService,
    NewslettersTemplatesService,
    AnalyticsService,
    DispatcherService,
  ],
  exports: [
    NewslettersService,
    NewslettersTemplatesService,
    AnalyticsService,
    DispatcherService,
  ],
})
export class NewslettersModule {}
