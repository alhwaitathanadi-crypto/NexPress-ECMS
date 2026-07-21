import { Module, MiddlewareConsumer, NestModule } from '@nestjs/common';
import { TenantMiddleware } from './common/middleware/tenant.middleware';
import { Role } from './users/entities/role.entity';
import { Permission } from './users/entities/permission.entity';
import { RefreshToken } from './auth/entities/refresh-token.entity';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { UsersModule } from './users/users.module';
import { User } from './users/entities/user.entity';
import { Article } from './articles/entities/article.entity';
import { AuthModule } from './auth/auth.module';
import { ArticlesModule } from './articles/articles.module';
import { AuthorsModule } from './authors/authors.module';
import { Author } from './authors/entities/author.entity';
import { MediaModule } from './media/media.module';
import { NotificationsModule } from './notifications/notifications.module';
import { Notification } from './notifications/entities/notification.entity';
import { CategoriesModule } from './categories/categories.module';
import { Category } from './categories/entities/category.entity';
import { CommentsModule } from './comments/comments.module';
import { Comment } from './comments/entities/comment.entity';
import { PublicComment } from './comments/entities/public-comment.entity';
import { ScheduleModule } from '@nestjs/schedule';
import { TagsModule } from './tags/tags.module';
import { Tag } from './tags/entities/tag.entity';
import { NewslettersModule } from './newsletters/newsletters.module';
import { Subscriber } from './newsletters/entities/subscriber.entity';
import { NewsletterCampaign } from './newsletters/entities/newsletter-campaign.entity';
import { Asset } from './media/entities/asset.entity';
import { SocialModule } from './social/social.module';
import { AuditModule } from './audit/audit.module';
import { AuditLog } from './audit/entities/audit-log.entity';
import { ThrottlerModule, ThrottlerGuard } from '@nestjs/throttler';
import { CacheModule } from '@nestjs/cache-manager';
import { APP_GUARD, APP_INTERCEPTOR, Reflector } from '@nestjs/core';
import { AuditInterceptor } from './audit/interceptors/audit.interceptor';
import { TwoFactorGuard } from './auth/guards/two-factor.guard';
import { AnalyticsModule } from './analytics/analytics.module';
import { SitesModule } from './sites/sites.module';
import { Site } from './sites/entities/site.entity';
import { redisStore } from 'cache-manager-redis-yet';
import { SubscriptionsModule } from './subscriptions/subscriptions.module';
import { Subscription } from './subscriptions/entities/subscription.entity';
import { UserPreference } from './users/entities/user-preference.entity';
import { RecommendationModule } from './recommendations/recommendation.module';
import { TrendsModule } from './trends/trends.module';
import { Trend } from './trends/entities/trend.entity';
import { SettingsModule } from './settings/settings.module';
import { SystemSetting } from './settings/entities/system-setting.entity';
import { FormsModule } from './forms/forms.module';
import { Form } from './forms/entities/form.entity';
import { FormSubmission } from './forms/entities/form-submission.entity';
import { SpacesModule } from './spaces/spaces.module';
import { FoldersModule } from './folders/folders.module';
import { ListsModule } from './lists/lists.module';
import { TasksModule } from './tasks/tasks.module';
import { TaskCommentsModule } from './task-comments/task-comments.module';
import { TaskAttachmentsModule } from './task-attachments/task-attachments.module';
import { TaskActivityModule } from './task-activity/task-activity.module';
import { Space } from './spaces/entities/space.entity';
import { Folder } from './folders/entities/folder.entity';
import { List } from './lists/entities/list.entity';
import { Task } from './tasks/entities/task.entity';
import { TaskComment } from './task-comments/entities/task-comment.entity';
import { TaskAttachment } from './task-attachments/entities/task-attachment.entity';
import { TaskActivity } from './task-activity/entities/task-activity.entity';
import { SearchModule } from './search/search.module';
import { SeedModule } from './common/seed/seed.module';
import { TenantsModule } from './tenants/tenants.module';
import { AIModule } from './ai/ai.module';
import { WebhooksModule } from './webhooks/webhooks.module';
import { AutomationsModule } from './automations/automations.module';
import { ArticleVersion } from './articles/entities/article-version.entity';
import { ArticleLock } from './articles/entities/article-lock.entity';
import { MediaFolder } from './media/entities/media-folder.entity';
import { Tenant } from './tenants/entities/tenant.entity';
import { EventEmitterModule } from '@nestjs/event-emitter';
import { AdCampaign } from './ads/entities/ad-campaign.entity';
import { AdCreative } from './ads/entities/ad-creative.entity';
import { AdInsight } from './ads/entities/ad-insight.entity';
import { AdsModule } from './ads/ads.module';
import { SupportModule } from './support/support.module';
import { Ticket } from './support/entities/ticket.entity';

@Module({
  imports: [
    EventEmitterModule.forRoot(),
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        type: 'better-sqlite3',
        database: configService.get<string>('DATABASE_PATH') || 'database.sqlite',
        entities: [
          User,
          Role,
          Permission,
          Article,
          Author,
          Notification,
          Category,
          Comment,
          PublicComment,
          Tag,
          Subscriber,
          NewsletterCampaign,
          Asset,
          AuditLog,
          Site,
          Subscription,
          UserPreference,
          Trend,
          SystemSetting,
          Form,
          FormSubmission,
          Space,
          Folder,
          List,
          Task,
          TaskComment,
          TaskAttachment,
          TaskActivity,
          ArticleVersion,
          ArticleLock,
          MediaFolder,
          Tenant,
          AdCampaign,
          AdCreative,
          AdInsight,
          Ticket,
          RefreshToken,
        ],
        synchronize: false, // Disabled for production safety to prevent data loss
      }),
    }),
    ScheduleModule.forRoot(),
    ThrottlerModule.forRoot([
      {
        name: 'short',
        ttl: 1000,
        limit: 100,
      },
      {
        name: 'medium',
        ttl: 10000,
        limit: 500,
      },
      {
        name: 'long',
        ttl: 60000,
        limit: 1000,
      },
    ]),
    CacheModule.registerAsync({
      isGlobal: true,
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: async (configService: ConfigService) => {
        const redisHost = configService.get('REDIS_HOST');
        if (redisHost) {
          return {
            store: await redisStore({
              socket: {
                host: redisHost,
                port: configService.get<number>('REDIS_PORT', 6379),
                tls: configService.get('REDIS_TLS') === 'true',
              },
              password: configService.get('REDIS_PASSWORD'),
              ttl: 30000,
            }),
          };
        }
        // Fallback to in-memory cache if Redis is not configured
        return {
          ttl: 30000,
        };
      },
    }),
    UsersModule,
    AuthModule,
    ArticlesModule,
    AuthorsModule,
    MediaModule,
    NotificationsModule,
    CategoriesModule,
    CommentsModule,
    TagsModule,
    NewslettersModule,
    AuditModule,
    SocialModule,
    AnalyticsModule,
    SeedModule,
    SitesModule,
    SubscriptionsModule,
    RecommendationModule,
    TrendsModule,
    SettingsModule,
    FormsModule,
    SpacesModule,
    FoldersModule,
    ListsModule,
    TasksModule,
    TaskCommentsModule,
    TaskAttachmentsModule,
    TaskActivityModule,
    SearchModule,
    TenantsModule,
    AIModule,
    WebhooksModule,
    AutomationsModule,
    AdsModule,
    SupportModule,
  ],
  controllers: [AppController],
  providers: [
    AppService,
    {
      provide: APP_GUARD,
      useClass: ThrottlerGuard,
    },
    {
      provide: APP_GUARD,
      useClass: TwoFactorGuard,
    },
    {
      provide: APP_INTERCEPTOR,
      useClass: AuditInterceptor,
    },
  ],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer
      .apply(TenantMiddleware)
      .exclude(
        'tenants/register',
        'api/swagger',
        'swagger'
      )
      .forRoutes('*');
  }
}
