import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { NotificationsController } from './notifications.controller';
import { NotificationsService } from './notifications.service';
import { Notification } from './entities/notification.entity';
import { NotificationsGateway } from './notifications.gateway';
import { AuthModule } from '../auth/auth.module';
import { FirebaseService } from './firebase.service';
import { SlackService } from './slack.service';
import { NotificationListener } from './listeners/notification.listener';
import { UsersModule } from '../users/users.module';

@Module({
  imports: [TypeOrmModule.forFeature([Notification]), AuthModule, UsersModule],
  controllers: [NotificationsController],
  providers: [
    NotificationsService,
    NotificationsGateway,
    FirebaseService,
    SlackService,
    NotificationListener,
  ],
  exports: [
    NotificationsService,
    NotificationsGateway,
    FirebaseService,
    SlackService,
  ],
})
export class NotificationsModule {}
