import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { TaskCommentsService } from './task-comments.service';
import { TaskCommentsController } from './task-comments.controller';
import { TaskComment } from './entities/task-comment.entity';
import { TaskActivityModule } from '../task-activity/task-activity.module';

@Module({
  imports: [TypeOrmModule.forFeature([TaskComment]), TaskActivityModule],
  controllers: [TaskCommentsController],
  providers: [TaskCommentsService],
  exports: [TaskCommentsService],
})
export class TaskCommentsModule {}
