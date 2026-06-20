import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AdCampaign } from './entities/ad-campaign.entity';
import { AdCreative } from './entities/ad-creative.entity';
import { AdInsight } from './entities/ad-insight.entity';
import { AdsService } from './ads.service';
import { AdsController } from './ads.controller';
import { SitesModule } from '../sites/sites.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([AdCampaign, AdCreative, AdInsight]),
    SitesModule,
  ],
  providers: [AdsService],
  controllers: [AdsController],
  exports: [AdsService],
})
export class AdsModule {}
