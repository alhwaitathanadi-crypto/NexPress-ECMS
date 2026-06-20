import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { SubscriptionsService } from './subscriptions.service';
import { SubscriptionsController } from './subscriptions.controller';
import { SubscriptionsAdminController } from './subscriptions-admin.controller';
import { Subscription } from './entities/subscription.entity';
import { User } from '../users/entities/user.entity';
import { Site } from '../sites/entities/site.entity';
import { SettingsModule } from '../settings/settings.module';
import { StripeProvider } from './providers/stripe.provider';
import { PAYMENT_PROVIDER } from './interfaces/payment-provider.interface';

@Module({
  imports: [
    TypeOrmModule.forFeature([Subscription, User, Site]),
    SettingsModule,
  ],
  controllers: [SubscriptionsController, SubscriptionsAdminController],
  providers: [
    SubscriptionsService,
    StripeProvider,
    {
      provide: PAYMENT_PROVIDER,
      useClass: StripeProvider,
    },
  ],
  exports: [SubscriptionsService],
})
export class SubscriptionsModule {}
