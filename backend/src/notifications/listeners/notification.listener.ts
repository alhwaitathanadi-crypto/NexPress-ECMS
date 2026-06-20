import { Injectable } from '@nestjs/common';
import { OnEvent } from '@nestjs/event-emitter';
import { NotificationsService } from '../notifications.service';
import {
  ArticleStatusChangedEvent,
  ArticleCommentedEvent,
} from '../events/article-events';
import { NotificationType } from '../entities/notification.entity';
import { UsersService } from '../../users/users.service';

@Injectable()
export class NotificationListener {
  constructor(
    private readonly notificationsService: NotificationsService,
    private readonly usersService: UsersService,
  ) {}

  @OnEvent('article.status.changed')
  async handleArticleStatusChanged(event: ArticleStatusChangedEvent) {
    const { articleId, newStatus, authorId, title } = event;

    const user = await this.usersService.findById(authorId);
    if (!user) return;

    let message = '';
    const notificationType = NotificationType.ARTICLE_STATUS;

    if (newStatus === 'published') {
      message = `Your article "${title}" has been published! 🚀`;
    } else if (newStatus === 'review') {
      message = `Article "${title}" is ready for review. 📝`;
    }

    if (message) {
      await this.notificationsService.create(
        user,
        message,
        notificationType,
        articleId,
      );
    }
  }

  @OnEvent('article.commented')
  async handleArticleCommented(event: ArticleCommentedEvent) {
    const { articleId, authorId, commenterName } = event;

    const user = await this.usersService.findById(authorId);
    if (!user) return;

    await this.notificationsService.create(
      user,
      `${commenterName} commented on your article.`,
      NotificationType.ARTICLE_COMMENT,
      articleId,
    );
  }
}
