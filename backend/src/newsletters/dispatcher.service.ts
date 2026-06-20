import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Subscriber } from './entities/subscriber.entity';
import { NewsletterCampaign } from './entities/newsletter-campaign.entity';
import * as webpush from 'web-push';
import { Resend } from 'resend';

@Injectable()
export class DispatcherService {
  private readonly logger = new Logger(DispatcherService.name);
  private resend: Resend;

  constructor(private configService: ConfigService) {
    const resendKey = this.configService.get('RESEND_API_KEY') || 're_dummy_key_for_init';
    this.resend = new Resend(resendKey);

    const publicVapidKey = this.configService.get('VAPID_PUBLIC_KEY');
    const privateVapidKey = this.configService.get('VAPID_PRIVATE_KEY');

    if (publicVapidKey && privateVapidKey) {
      webpush.setVapidDetails(
        'mailto:support@nexpress.io',
        publicVapidKey,
        privateVapidKey,
      );
    }
  }

  async dispatch(campaign: NewsletterCampaign, subscribers: Subscriber[]) {
    this.logger.log(
      `Starting dispatch for campaign: ${campaign.id} to ${subscribers.length} subscribers`,
    );

    // Grouping by Channel as per user suggestion
    const cohorts = {
      email: subscribers.filter((s) => s.channels?.includes('email')),
      push: subscribers.filter((s) => s.channels?.includes('push')),
      whatsapp: subscribers.filter((s) => s.channels?.includes('whatsapp')),
    };

    // Parallel Dispatch with allSettled
    const results = await Promise.allSettled([
      this.sendBulkEmail(cohorts.email, campaign),
      this.sendBulkPush(cohorts.push, campaign),
      this.logBulkWhatsApp(cohorts.whatsapp, campaign),
    ]);

    results.forEach((result, index) => {
      if (result.status === 'rejected') {
        this.logger.error(`Channel ${index} failed: ${result.reason}`);
      }
    });

    return results;
  }

  private async sendBulkEmail(
    subscribers: Subscriber[],
    campaign: NewsletterCampaign,
  ) {
    if (!subscribers.length) return;

    for (const sub of subscribers) {
      try {
        // trackingPixel addition
        const trackingUrl = `${this.configService.get('BACKEND_URL')}/newsletters/track/open/${campaign.id}/${sub.id}`;
        const trackedContent = `${campaign.htmlContent}<img src="${trackingUrl}" width="1" height="1" style="display:none;" />`;

        await this.resend.emails.send({
          from: 'NexPress <digest@nexpress.io>',
          to: sub.email,
          subject: campaign.subject,
          html: trackedContent,
        });
      } catch (e) {
        this.logger.error(`Failed to send email to ${sub.email}: ${e.message}`);
      }
    }
  }

  private async sendBulkPush(
    subscribers: Subscriber[],
    campaign: NewsletterCampaign,
  ) {
    if (!subscribers.length) return;

    const payload = JSON.stringify({
      title: campaign.subject,
      body: 'إليك آخر المستجدات من نيكست بريس',
      icon: '/logo.png',
      url: `${this.configService.get('FRONTEND_URL')}/dashboard/newsletters`,
      campaignId: campaign.id,
    });

    for (const sub of subscribers) {
      if (sub.pushSubscription) {
        try {
          await webpush.sendNotification(sub.pushSubscription, payload);
        } catch (e) {
          this.logger.error(`Failed to send push to ${sub.id}: ${e.message}`);
          if (e.statusCode === 410) {
            // Subscription expired/removed
            // Optionally mark sub.pushSubscription as null
          }
        }
      }
    }
  }

  private async logBulkWhatsApp(
    subscribers: Subscriber[],
    campaign: NewsletterCampaign,
  ) {
    // Current logic: Just logging/preparing for stats as WhatsApp is share-based for now
    this.logger.log(
      `WhatsApp cohort size: ${subscribers.length} for campaign ${campaign.id}`,
    );
    return Promise.resolve();
  }
}
