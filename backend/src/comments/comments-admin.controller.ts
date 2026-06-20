import {
  Controller,
  Get,
  Patch,
  Body,
  Param,
  UseGuards,
  Query,
  Req,
} from '@nestjs/common';
import { CommentsService } from './comments.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { CommentStatus } from './enums/comment-status.enum';
import { UserRole } from '../users/enums/user-role.enum';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';

@ApiTags('admin-comments')
@Controller('admin/comments')
@UseGuards(JwtAuthGuard, RolesGuard)
@ApiBearerAuth()
export class AdminCommentsController {
  constructor(private readonly commentsService: CommentsService) {}

  @Get()
  @Roles(UserRole.ADMIN, UserRole.CHIEF_EDITOR)
  @ApiOperation({ summary: 'Find all comments with filtering (Admin only)' })
  @ApiQuery({ name: 'siteId', required: false })
  @ApiQuery({ name: 'status', required: false, enum: CommentStatus })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  async findAll(
    @Query('siteId') siteId?: string,
    @Query('status') status?: CommentStatus,
    @Query('page') page?: number,
    @Query('limit') limit?: number,
  ) {
    return await this.commentsService.findAll({ siteId, status, page, limit });
  }

  @Patch(':id/status')
  @Roles(UserRole.ADMIN, UserRole.CHIEF_EDITOR)
  @ApiOperation({ summary: 'Update comment status (Admin only)' })
  async updateStatus(
    @Param('id') id: string,
    @Body('status') status: CommentStatus,
  ) {
    return await this.commentsService.updateStatus(id, status);
  }
}
