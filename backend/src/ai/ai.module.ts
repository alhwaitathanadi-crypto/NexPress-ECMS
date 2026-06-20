import { Module } from '@nestjs/common';
import { CacheModule } from '@nestjs/cache-manager';
import { AIService } from './ai.service';
import { AIImageService } from './ai-image.service';
import { AIController } from './ai.controller';
import { SettingsModule } from '../settings/settings.module';
import { ConfigModule } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AILog } from './entities/ai-log.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([AILog]),
    SettingsModule, 
    ConfigModule, 
    CacheModule.register()
  ],
  controllers: [AIController],
  providers: [AIService, AIImageService],
  exports: [AIService, AIImageService, TypeOrmModule],
})
export class AIModule {}
