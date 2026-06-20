import { Module, Global } from '@nestjs/common';
import { SocialService } from './social.service';
import { SitesModule } from '../sites/sites.module';

@Global()
@Module({
  imports: [SitesModule],
  providers: [SocialService],
  exports: [SocialService],
})
export class SocialModule {}
