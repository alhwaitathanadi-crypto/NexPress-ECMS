import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
} from '@nestjs/common';
import { SkipThrottle } from '@nestjs/throttler';
import { CategoriesService } from './categories.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { RequirePermissions } from '../auth/decorators/permissions.decorator';
import { PERMISSIONS } from '../users/constants/permissions.constant';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { SiteId } from '../sites/decorators/site-id.decorator';
import { TenantInterceptor } from '../sites/interceptors/tenant.interceptor';
import { UseInterceptors } from '@nestjs/common';
import { CacheInterceptor, CacheTTL } from '@nestjs/cache-manager';

@ApiTags('categories')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@UseInterceptors(TenantInterceptor)
@SkipThrottle()
@Controller('categories')
export class CategoriesController {
  constructor(private readonly categoriesService: CategoriesService) {}

  @Get()
  @ApiOperation({ summary: 'Get all categories for the current site' })
  @UseInterceptors(CacheInterceptor)
  @CacheTTL(3600) // Cache categories for 1 hour
  findAll(@SiteId() siteId: string) {
    return this.categoriesService.findAll(siteId);
  }

  @Post()
  @RequirePermissions(PERMISSIONS.SETTINGS_MANAGE)
  @ApiOperation({ summary: 'Create a new category' })
  create(
    @Body()
    body: {
      name: string;
      color?: string;
      description?: string;
      parentId?: string;
    },
    @SiteId() siteId: string,
  ) {
    return this.categoriesService.create({ ...body, siteId });
  }

  @Patch(':id')
  @RequirePermissions(PERMISSIONS.SETTINGS_MANAGE)
  @ApiOperation({ summary: 'Update a category' })
  update(
    @Param('id') id: string,
    @Body()
    body: Partial<{
      name: string;
      color: string;
      description: string;
      parentId: string;
    }>,
    @SiteId() siteId: string,
  ) {
    return this.categoriesService.update(id, body);
  }

  @Delete(':id')
  @RequirePermissions(PERMISSIONS.SETTINGS_MANAGE)
  @ApiOperation({ summary: 'Delete a category' })
  remove(@Param('id') id: string) {
    return this.categoriesService.remove(id);
  }
}
