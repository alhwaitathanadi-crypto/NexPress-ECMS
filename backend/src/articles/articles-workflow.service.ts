import {
  Injectable,
  ForbiddenException,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Article } from './entities/article.entity';
import { ArticleComment } from './entities/article-comment.entity';
import { ArticleStatus } from './enums/article-status.enum';
import { User } from '../users/entities/user.entity';
import { NotificationsService } from '../notifications/notifications.service';
import { NotificationType } from '../notifications/entities/notification.entity';
import { ActivityLog } from './entities/activity-log.entity';

@Injectable()
export class ArticlesWorkflowService {
  constructor(
    @InjectRepository(Article)
    private readonly articleRepository: Repository<Article>,
    @InjectRepository(ArticleComment)
    private readonly commentRepository: Repository<ArticleComment>,
    @InjectRepository(ActivityLog)
    private readonly activityLogRepository: Repository<ActivityLog>,
    private readonly notificationsService: NotificationsService,
  ) {}

  async updateStatus(
    articleId: string,
    newStatus: ArticleStatus,
    user: User,
    clientInfo?: { ip: string; userAgent: string },
  ) {
    const article = await this.articleRepository.findOne({
      where: { id: articleId },
      relations: ['author', 'site'],
    });
    if (!article) throw new NotFoundException('Article not found');

    const roleName = user.role?.name?.toLowerCase() || '';
    const isOwner = article.authorId === user.id;
    const isEditor = ['admin', 'editor', 'chief_editor', 'superadmin'].includes(
      roleName,
    );

    // Workflow Logic based on User Recommendations
    if (newStatus === ArticleStatus.PENDING_REVIEW && !isOwner && !isEditor) {
      throw new ForbiddenException(
        'Only the author or an editor can submit for review',
      );
    }

    if (
      [
        ArticleStatus.APPROVED,
        ArticleStatus.PUBLISHED,
        ArticleStatus.REJECTED,
      ].includes(newStatus)
    ) {
      if (!isEditor) {
        throw new ForbiddenException(
          'Only editors can approve, publish, or reject articles',
        );
      }
    }

    const oldStatus = article.status;
    article.status = newStatus;

    if (newStatus === ArticleStatus.PUBLISHED) {
      article.publishedAt = new Date();
    }

    const saved = await this.articleRepository.save(article);

    // Activity Logging
    await this.activityLogRepository.save({
      userId: user.id,
      siteId: article.siteId || user.siteId, // Site context
      action: `ARTICLE_STATUS_CHANGE: ${oldStatus} -> ${newStatus}`,
      details: { articleId, title: article.title },
      ipAddress: clientInfo?.ip,
      userAgent: clientInfo?.userAgent,
    });

    // Notifications
    if (article.authorId !== user.id) {
      await this.notificationsService.create(
        article.author,
        `تم تغيير حالة مقالك "${article.title}" إلى ${newStatus}`,
        NotificationType.ARTICLE_STATUS,
        article.id,
      );
    }

    return saved;
  }

  async addComment(
    articleId: string,
    content: string,
    user: User,
    parentId?: string,
  ) {
    const comment = this.commentRepository.create({
      articleId,
      authorId: user.id,
      content,
      parentId,
    });
    const saved = await this.commentRepository.save(comment);

    // Notify Article Author (if not the commenter)
    const article = await this.articleRepository.findOne({
      where: { id: articleId },
      relations: ['author'],
    });
    if (article && article.authorId !== user.id) {
      await this.notificationsService.create(
        article.author,
        `لديك تعليق جديد على مقالك "${article.title}" من ${user.fullName || user.email}`,
        NotificationType.ARTICLE_COMMENT,
        article.id,
      );
    }

    return saved;
  }

  async getComments(articleId: string) {
    return this.commentRepository.find({
      where: { articleId },
      relations: ['author'],
      order: { createdAt: 'ASC' },
    });
  }

  async resolveComment(commentId: string, user: User) {
    const comment = await this.commentRepository.findOne({
      where: { id: commentId },
    });
    if (!comment) throw new NotFoundException('Comment not found');

    comment.isResolution = true;
    comment.resolvedAt = new Date();
    comment.resolvedById = user.id;

    return this.commentRepository.save(comment);
  }
}
