import {
  Controller,
  Get,
  UseGuards,
  Query,
} from '@nestjs/common';
import { SubscriptionsService } from './subscriptions.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { UserRole } from '../users/enums/user-role.enum';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';

@ApiTags('admin-subscriptions')
@Controller('admin/subscriptions')
@UseGuards(JwtAuthGuard, RolesGuard)
@ApiBearerAuth()
export class SubscriptionsAdminController {
  constructor(private readonly subscriptionsService: SubscriptionsService) {}

  @Get('stats')
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Get global subscription statistics (Admin only)' })
  @ApiQuery({ name: 'siteId', required: false })
  async getStats(@Query('siteId') siteId?: string) {
    return await this.subscriptionsService.getGlobalStats(siteId);
  }

  @Get()
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'List all subscriptions across sites (Admin only)' })
  @ApiQuery({ name: 'siteId', required: false })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  async findAll(
    @Query('siteId') siteId?: string,
    @Query('page') page?: number,
    @Query('limit') limit?: number,
  ) {
    return await this.subscriptionsService.findAll({ siteId, page, limit });
  }
}
