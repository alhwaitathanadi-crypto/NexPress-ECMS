import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { MediaController } from './media.controller';
import { MediaService } from './media.service';
import { Asset } from './entities/asset.entity';
import { MediaFolder } from './entities/media-folder.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Asset, MediaFolder])],
  controllers: [MediaController],
  providers: [MediaService],
})
export class MediaModule {}
