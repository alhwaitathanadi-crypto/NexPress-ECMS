import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AnalyticsController } from './analytics.controller';
import { AnalyticsService } from './analytics.service';
import { Article } from '../articles/entities/article.entity';
import { Subscriber } from '../newsletters/entities/subscriber.entity';
import { Category } from '../categories/entities/category.entity';
import { ArticleView } from '../articles/entities/article-view.entity';
import { ShareEvent } from './entities/share-event.entity';
import { ArticleEngagement } from './entities/article-engagement.entity';
import { RealtimeService } from './realtime.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Article,
      Subscriber,
      Category,
      ArticleView,
      ShareEvent,
      ArticleEngagement,
    ]),
  ],
  controllers: [AnalyticsController],
  providers: [AnalyticsService, RealtimeService],
  exports: [AnalyticsService, RealtimeService],
})
export class AnalyticsModule {}
