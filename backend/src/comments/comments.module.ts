import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Comment } from './entities/comment.entity';
import { PublicComment } from './entities/public-comment.entity';
import { CommentsService } from './comments.service';
import { CommentsController } from './comments.controller';
import { PublicCommentsService } from './public-comments.service';
import { PublicCommentsController } from './public-comments.controller';
import { AdminCommentsController } from './comments-admin.controller';

@Module({
  imports: [TypeOrmModule.forFeature([Comment, PublicComment])],
  providers: [CommentsService, PublicCommentsService],
  controllers: [CommentsController, PublicCommentsController, AdminCommentsController],
  exports: [CommentsService, PublicCommentsService],
})
export class CommentsModule {}
