import { Injectable, Logger } from '@nestjs/common';
import axios from 'axios';

@Injectable()
export class SlackService {
  private readonly logger = new Logger(SlackService.name);

  async sendNotification(
    webhookUrl: string,
    message: string,
    title?: string,
    color: string = '#38bdf8',
  ) {
    if (!webhookUrl) {
      this.logger.warn(
        'Slack webhook URL not provided, skipping notification.',
      );
      return;
    }

    try {
      const payload = {
        attachments: [
          {
            fallback: message,
            color: color,
            title: title || 'تنبيه جديد من نظام الأخبار',
            text: message,
            footer: 'Antigravity News Engine',
            ts: Math.floor(Date.now() / 1000),
          },
        ],
      };

      await axios.post(webhookUrl, payload);
      this.logger.log('Slack notification sent successfully');
    } catch (error) {
      this.logger.error(`Failed to send Slack notification: ${error.message}`);
    }
  }
}
