import { Module } from '@nestjs/common';
import { AutomationsService } from './automations.service';
import { ArticlesModule } from '../articles/articles.module';
import { AIModule } from '../ai/ai.module';
import { NewslettersModule } from '../newsletters/newsletters.module';
import { SitesModule } from '../sites/sites.module';
import { AutomationsTestController } from './automations-test.controller';

@Module({
  imports: [ArticlesModule, AIModule, NewslettersModule, SitesModule],
  providers: [AutomationsService],
  controllers: [AutomationsTestController],
  exports: [AutomationsService],
})
export class AutomationsModule {}
