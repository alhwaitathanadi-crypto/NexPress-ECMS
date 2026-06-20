import {
  Controller,
  Post,
  Body,
  Param,
  Get,
  UseGuards,
  Request as Req,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { ArticlesWorkflowService } from './articles-workflow.service';
import { ArticleStatus } from './enums/article-status.enum';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RequirePermissions } from '../auth/decorators/permissions.decorator';
import { PERMISSIONS } from '../users/constants/permissions.constant';

export class UpdateStatusDto {
  status: ArticleStatus;
}

export class AddCommentDto {
  content: string;
  parentId?: string;
}

@ApiTags('articles-workflow')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('articles/:articleId/workflow')
export class ArticlesWorkflowController {
  constructor(private readonly workflowService: ArticlesWorkflowService) {}

  @Post('status')
  @RequirePermissions(PERMISSIONS.ARTICLES_APPROVE, PERMISSIONS.ARTICLES_REJECT, PERMISSIONS.ARTICLES_SUBMIT)
  @ApiOperation({ summary: 'Update article editorial status' })
  async updateStatus(
    @Param('articleId') articleId: string,
    @Body() dto: UpdateStatusDto,
    @Req() req: any,
  ) {
    const clientInfo = {
      ip:
        req.ip ||
        req.headers['x-forwarded-for'] ||
        req.connection.remoteAddress,
      userAgent: req.headers['user-agent'],
    };
    return this.workflowService.updateStatus(
      articleId,
      dto.status,
      req.user,
      clientInfo,
    );
  }

  @Post('comments')
  @ApiOperation({ summary: 'Add an internal editorial comment' })
  async addComment(
    @Param('articleId') articleId: string,
    @Body() dto: AddCommentDto,
    @Req() req: any,
  ) {
    return this.workflowService.addComment(
      articleId,
      dto.content,
      req.user,
      dto.parentId,
    );
  }

  @Get('comments')
  @ApiOperation({ summary: 'Get all internal comments for an article' })
  async getComments(@Param('articleId') articleId: string) {
    return this.workflowService.getComments(articleId);
  }

  @Post('comments/:commentId/resolve')
  @ApiOperation({ summary: 'Mark a comment/request as resolved' })
  async resolveComment(@Param('commentId') commentId: string, @Req() req: any) {
    return this.workflowService.resolveComment(commentId, req.user);
  }
}
