import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { NewsletterCampaign } from './entities/newsletter-campaign.entity';

@Injectable()
export class AnalyticsService {
  constructor(
    @InjectRepository(NewsletterCampaign)
    private campaignRepository: Repository<NewsletterCampaign>,
  ) {}

  async recordOpen(campaignId: string) {
    const campaign = await this.campaignRepository.findOneBy({
      id: campaignId,
    });
    if (campaign) {
      campaign.openCount += 1;
      // Update channel specific stats if available
      if (!campaign.channelStats) {
        campaign.channelStats = {
          email: { sent: 0, opened: 0 },
          push: { sent: 0, opened: 0 },
          whatsapp: { shares: 0 },
        };
      }
      campaign.channelStats.email.opened += 1;
      await this.campaignRepository.save(campaign);
    }
  }

  async recordClick(campaignId: string) {
    const campaign = await this.campaignRepository.findOneBy({
      id: campaignId,
    });
    if (campaign) {
      campaign.clickCount += 1;
      await this.campaignRepository.save(campaign);
    }
  }

  async recordWhatsAppShare(campaignId: string) {
    const campaign = await this.campaignRepository.findOneBy({
      id: campaignId,
    });
    if (campaign) {
      if (!campaign.channelStats) {
        campaign.channelStats = {
          email: { sent: 0, opened: 0 },
          push: { sent: 0, opened: 0 },
          whatsapp: { shares: 0 },
        };
      }
      campaign.channelStats.whatsapp.shares += 1;
      await this.campaignRepository.save(campaign);
    }
  }

  async getStats(campaignId: string) {
    const campaign = await this.campaignRepository.findOneBy({
      id: campaignId,
    });
    if (!campaign) throw new NotFoundException('Campaign not found');

    return {
      sent: campaign.sentCount,
      opened: campaign.openCount,
      clicked: campaign.clickCount,
      openRate:
        campaign.sentCount > 0
          ? (campaign.openCount / campaign.sentCount) * 100
          : 0,
      clickRate:
        campaign.openCount > 0
          ? (campaign.clickCount / campaign.openCount) * 100
          : 0,
      channelStats: campaign.channelStats,
    };
  }
}
