import { Module, forwardRef } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ArticlesService } from './articles.service';
import { ArticlesGateway } from './articles.gateway';
import { ArticlesController } from './articles.controller';
import { ArticlesStatsController } from './articles-stats.controller';
import { ArticlesSEOController } from './articles-seo.controller';
import { Article } from './entities/article.entity';
import { RssService } from './rss.service';
import { ArticlesRssController } from './articles-rss.controller';
import { ArticlesWorkflowController } from './articles-workflow.controller';
import { ArticleComment } from './entities/article-comment.entity';
import { ArticlesWorkflowService } from './articles-workflow.service';
import { SearchSyncService } from './search-sync.service';
import { Tag } from '../tags/entities/tag.entity';
import { UsersModule } from '../users/users.module';
import { NotificationsModule } from '../notifications/notifications.module';
import { CategoriesModule } from '../categories/categories.module';
import { AuthorsModule } from '../authors/authors.module';
import { Author } from '../authors/entities/author.entity';
import { TasksService } from './tasks.service';
import { SubscriptionsModule } from '../subscriptions/subscriptions.module';
import { SubscriptionGuard } from '../auth/guards/subscription.guard';
import { RecommendationModule } from '../recommendations/recommendation.module';
import { SitesModule } from '../sites/sites.module';
import { ArticleVersion } from './entities/article-version.entity';
import { ArticleLock } from './entities/article-lock.entity';
import { ArticleView } from './entities/article-view.entity';
import { Category } from '../categories/entities/category.entity';
import { Site } from '../sites/entities/site.entity';
import { AuthModule } from '../auth/auth.module';
import { WsJwtGuard } from '../auth/guards/ws-jwt.guard';
import { SearchModule } from '../search/search.module';
import { WebhooksModule } from '../webhooks/webhooks.module';
import { AIModule } from '../ai/ai.module';
import { AnalyticsModule } from '../analytics/analytics.module';
import { ActivityLog } from './entities/activity-log.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Article,
      Category,
      Tag,
      Site,
      Author,
      ArticleVersion,
      ArticleLock,
      ArticleComment,
      ArticleView,
      ActivityLog,
    ]),
    UsersModule,
    NotificationsModule,
    CategoriesModule,
    AuthorsModule,
    SubscriptionsModule,
    SitesModule,
    AuthModule,
    SearchModule,
    WebhooksModule,
    AIModule,
    AnalyticsModule,
    forwardRef(() => RecommendationModule),
  ],
  providers: [
    ArticlesService,
    ArticlesWorkflowService,
    SearchSyncService,
    TasksService,
    SubscriptionGuard,
    RssService,
    ArticlesGateway,
    WsJwtGuard,
  ],
  controllers: [
    ArticlesStatsController,
    ArticlesController,
    ArticlesRssController,
    ArticlesWorkflowController,
    ArticlesSEOController,
  ],
  exports: [ArticlesService],
})
export class ArticlesModule {}
