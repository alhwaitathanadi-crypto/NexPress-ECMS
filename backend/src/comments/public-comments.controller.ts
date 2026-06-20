import {
  Controller,
  Post,
  Get,
  Patch,
  Delete,
  Param,
  Body,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { CacheInterceptor, CacheTTL } from '@nestjs/cache-manager';
import { PublicCommentsService } from './public-comments.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { UserRole } from '../users/enums/user-role.enum';
import { ApiTags } from '@nestjs/swagger';

@ApiTags('Public Comments')
@Controller('public')
export class PublicCommentsController {
  constructor(private readonly service: PublicCommentsService) {}

  @Post('articles/:articleId/comments')
  create(
    @Param('articleId') articleId: string,
    @Body()
    body: {
      authorName: string;
      authorEmail: string;
      content: string;
      parentId?: string;
    },
  ) {
    return this.service.create({ articleId, ...body });
  }

  @Get('articles/:articleId/comments')
  @UseInterceptors(CacheInterceptor)
  @CacheTTL(60) // Cache comments for 1 minute
  findByArticle(@Param('articleId') articleId: string) {
    return this.service.findByArticle(articleId);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.CHIEF_EDITOR)
  @Get('comments/pending')
  findPending() {
    return this.service.findPending();
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.CHIEF_EDITOR)
  @Patch('comments/:id/approve')
  approve(@Param('id') id: string) {
    return this.service.approve(id);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.CHIEF_EDITOR)
  @Delete('comments/:id')
  remove(@Param('id') id: string) {
    return this.service.remove(id);
  }
}
