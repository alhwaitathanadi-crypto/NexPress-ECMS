import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, In, LessThanOrEqual, MoreThanOrEqual } from 'typeorm';
import { AdCampaign } from './entities/ad-campaign.entity';
import { AdCreative } from './entities/ad-creative.entity';
import { AdInsight } from './entities/ad-insight.entity';
import {
  AdStatus,
  AdPlacementType,
  AdPricingModel,
  AdCreativeType,
} from './enums/ads.enum';
import {
  CreateAdCampaignDto,
  UpdateAdCampaignDto,
  CreateAdCreativeDto,
} from './dto/ads.dto';

@Injectable()
export class AdsService {
  constructor(
    @InjectRepository(AdCampaign)
    private readonly campaignRepository: Repository<AdCampaign>,
    @InjectRepository(AdCreative)
    private readonly creativeRepository: Repository<AdCreative>,
    @InjectRepository(AdInsight)
    private readonly insightRepository: Repository<AdInsight>,
  ) {}

  // CAMPAIGNS
  async createCampaign(dto: CreateAdCampaignDto, siteId: string) {
    const campaign = this.campaignRepository.create({
      ...dto,
      siteId,
      startDate: new Date(dto.startDate),
      endDate: new Date(dto.endDate),
    });
    return this.campaignRepository.save(campaign);
  }

  async getCampaigns(siteId?: string) {
    return this.campaignRepository.find({
      where: siteId ? { siteId } : {},
      order: { createdAt: 'DESC' },
      relations: ['creatives'],
    });
  }

  async updateCampaign(id: string, dto: UpdateAdCampaignDto, siteId: string) {
    const campaign = await this.campaignRepository.findOne({
      where: { id, siteId },
    });
    if (!campaign) throw new NotFoundException('Campaign not found');

    Object.assign(campaign, dto);
    if (dto.startDate) campaign.startDate = new Date(dto.startDate);
    if (dto.endDate) campaign.endDate = new Date(dto.endDate);

    return this.campaignRepository.save(campaign);
  }

  // CREATIVES
  async createCreative(dto: CreateAdCreativeDto, siteId: string) {
    const campaign = await this.campaignRepository.findOne({
      where: { id: dto.campaignId, siteId },
    });
    if (!campaign) throw new NotFoundException('Campaign not found');

    const creative = this.creativeRepository.create({
      ...dto,
      siteId,
    });
    return this.creativeRepository.save(creative);
  }

  async getCreatives(siteId?: string) {
    return this.creativeRepository.find({
      where: siteId ? { siteId } : {},
      order: { createdAt: 'DESC' },
      relations: ['campaign'],
    });
  }

  // AD DELIVERY LOGIC (Priority: Custom -> AdSense/Network -> House Ads)
  async getAdForPlacement(siteId: string, placement: AdPlacementType) {
    const now = new Date();

    // Find all active creatives for this placement in active campaigns
    const ads = await this.creativeRepository.find({
      where: {
        siteId,
        placement,
        isActive: true,
        campaign: {
          isActive: true,
          status: AdStatus.ACTIVE,
          startDate: LessThanOrEqual(now),
          endDate: MoreThanOrEqual(now),
        },
      },
      order: { priority: 'DESC', createdAt: 'DESC' },
      relations: ['campaign'],
    });

    if (ads.length === 0) return null;

    // Prioritization:
    // 1. IMAGE (Custom Direct Ads)
    // 2. HTML/NETWORK (AdSense etc)
    const priorityOrder = [
      AdCreativeType.IMAGE,
      AdCreativeType.HTML,
      AdCreativeType.NETWORK,
    ];

    for (const type of priorityOrder) {
      const match = ads.find((a) => a.type === type);
      if (match) {
        // Automatically track impression
        this.trackImpression(match.id, siteId);
        return match;
      }
    }

    return ads[0];
  }

  // TRACKING & REVENUE
  async trackImpression(creativeId: string, siteId: string) {
    const creative = await this.creativeRepository.findOne({
      where: { id: creativeId, siteId },
      relations: ['campaign'],
    });
    if (!creative) return;

    creative.impressions += 1;

    // Handle CPM Revenue
    if (creative.pricingModel === AdPricingModel.CPM) {
      const revenue = Number(creative.pricePerUnit) / 1000;
      creative.totalRevenue = Number(creative.totalRevenue) + revenue;
      creative.campaign.totalRevenue =
        Number(creative.campaign.totalRevenue) + revenue;
      await this.campaignRepository.save(creative.campaign);
      await this.updateDailyInsight(creativeId, siteId, 1, 0, revenue);
    } else {
      await this.updateDailyInsight(creativeId, siteId, 1, 0, 0);
    }

    await this.creativeRepository.save(creative);
  }

  async trackClick(creativeId: string, siteId: string) {
    const creative = await this.creativeRepository.findOne({
      where: { id: creativeId, siteId },
      relations: ['campaign'],
    });
    if (!creative) return;

    creative.clicks += 1;

    // Handle CPC Revenue
    if (creative.pricingModel === AdPricingModel.CPC) {
      const revenue = Number(creative.pricePerUnit);
      creative.totalRevenue = Number(creative.totalRevenue) + revenue;
      creative.campaign.totalRevenue =
        Number(creative.campaign.totalRevenue) + revenue;
      await this.campaignRepository.save(creative.campaign);
      await this.updateDailyInsight(creativeId, siteId, 0, 1, revenue);
    } else {
      await this.updateDailyInsight(creativeId, siteId, 0, 1, 0);
    }

    await this.creativeRepository.save(creative);
  }

  private async updateDailyInsight(
    creativeId: string,
    siteId: string,
    impressions: number,
    clicks: number,
    revenue: number,
  ) {
    const today = new Date().toISOString().split('T')[0];

    let insight = await this.insightRepository.findOne({
      where: { creativeId, siteId, date: today },
    });

    if (!insight) {
      insight = this.insightRepository.create({
        creativeId,
        siteId,
        date: today,
        impressions,
        clicks,
        revenue,
      });
    } else {
      insight.impressions += impressions;
      insight.clicks += clicks;
      insight.revenue = Number(insight.revenue) + revenue;
    }

    await this.insightRepository.save(insight);
  }

  async getStatsOverview(siteId?: string) {
    const isGlobal = !siteId;
    const where = siteId ? { siteId } : {};

    const insights = await this.insightRepository.find({
      where,
      order: { date: 'DESC' },
      take: isGlobal ? 100 : 30, // Increased limit for global view
    });

    const totalImpressions =
      (await this.creativeRepository.sum('impressions', where)) ?? 0;
    const totalClicks =
      (await this.creativeRepository.sum('clicks', where)) ?? 0;
    const totalRevenue =
      (await this.campaignRepository.sum('totalRevenue', where)) ?? 0;

    return {
      scope: isGlobal ? 'GLOBAL' : `SITE:${siteId}`,
      overview: {
        totalImpressions: totalImpressions || 0,
        totalClicks: totalClicks || 0,
        totalRevenue: totalRevenue || 0,
        avgCtr: totalImpressions ? (totalClicks / totalImpressions) * 100 : 0,
      },
      chartData: insights.reverse(),
    };
  }
}
