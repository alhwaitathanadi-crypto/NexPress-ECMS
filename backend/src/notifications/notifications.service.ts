import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import axios from 'axios';
import { Notification, NotificationType } from './entities/notification.entity';
import { User } from '../users/entities/user.entity';
import { NotificationsGateway } from './notifications.gateway';
import { FirebaseService } from './firebase.service';
import { SlackService } from './slack.service';

@Injectable()
export class NotificationsService {
  constructor(
    @InjectRepository(Notification)
    private readonly notificationRepository: Repository<Notification>,
    private readonly notificationsGateway: NotificationsGateway,
    private readonly firebaseService: FirebaseService,
    private readonly slackService: SlackService,
  ) {}

  async sendExternalWebhook(
    url: string,
    payload: Record<string, unknown>,
  ): Promise<void> {
    try {
      await axios.post(url, payload);
    } catch (error) {
      console.error('Failed to send external webhook:', error.message);
    }
  }

  async create(
    user: User,
    message: string,
    type: NotificationType,
    relatedArticleId?: string,
  ): Promise<Notification> {
    const notification = this.notificationRepository.create({
      user,
      message,
      type,
      relatedArticleId,
    });

    // Save to database
    const savedNotification =
      await this.notificationRepository.save(notification);

    // Emit live event via WebSocket
    this.notificationsGateway.sendNotificationToUser(
      user.id,
      savedNotification,
    );

    // Trigger Push Notification if token exists
    if (user.pushToken) {
      this.firebaseService
        .sendPushNotification(user.pushToken, 'تنبيه جديد', message, {
          notificationId: savedNotification.id,
          articleId: relatedArticleId || '',
        })
        .catch((err) => console.error('Push notification failed', err));
    }

    // Trigger Slack notification for important events (e.g., status changes or critical alerts)
    const slackWebhookUrl = process.env.SLACK_WEBHOOK_URL;
    if (
      slackWebhookUrl &&
      (type === NotificationType.ARTICLE_STATUS ||
        type === NotificationType.TASK_ASSIGNED)
    ) {
      this.slackService
        .sendNotification(slackWebhookUrl, message, 'تنبيه إداري')
        .catch((err) => console.error('Slack notification failed', err));
    }

    return savedNotification;
  }

  async findByUser(userId: string): Promise<Notification[]> {
    return this.notificationRepository.find({
      where: { user: { id: userId } },
      order: { createdAt: 'DESC' },
      take: 50,
    });
  }

  async markAsRead(id: string): Promise<void> {
    await this.notificationRepository.update(id, { read: true });
  }

  async markAllAsRead(userId: string): Promise<void> {
    await this.notificationRepository.update(
      { user: { id: userId } as any, read: false },
      { read: true },
    );
  }

  async remove(id: string): Promise<void> {
    await this.notificationRepository.delete(id);
  }
}
