import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
  UseInterceptors,
  BadRequestException,
} from '@nestjs/common';
import { SkipThrottle } from '@nestjs/throttler';
import { TagsService } from './tags.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { RequirePermissions } from '../auth/decorators/permissions.decorator';
import { PERMISSIONS } from '../users/constants/permissions.constant';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { SiteId } from '../sites/decorators/site-id.decorator';
import { TenantInterceptor } from '../sites/interceptors/tenant.interceptor';
import { Tag } from './entities/tag.entity';

@ApiTags('tags')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@UseInterceptors(TenantInterceptor)
@SkipThrottle()
@Controller('tags')
export class TagsController {
  constructor(private readonly tagsService: TagsService) {}

  @Post()
  @RequirePermissions(PERMISSIONS.ARTICLES_CREATE)
  @ApiOperation({ summary: 'Create a new tag' })
  async create(
    @Body() data: { name: string; description?: string },
    @SiteId() siteId: string,
  ) {
    return await this.tagsService.create({ ...data, siteId });
  }

  @Get()
  @ApiOperation({ summary: 'Get all tags for the current site' })
  async findAll(@SiteId() siteId: string) {
    return await this.tagsService.findAll(siteId);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a single tag' })
  async findOne(@Param('id') id: string, @SiteId() siteId: string) {
    return await this.tagsService.findOne(id, siteId);
  }

  @Patch(':id')
  @RequirePermissions(PERMISSIONS.ARTICLES_EDIT_ANY)
  @ApiOperation({ summary: 'Update a tag' })
  async update(
    @Param('id') id: string,
    @SiteId() siteId: string,
    @Body() data: Partial<Tag>,
  ) {
    return await this.tagsService.update(id, siteId, data);
  }

  @Delete(':id')
  @RequirePermissions(PERMISSIONS.SETTINGS_MANAGE)
  @ApiOperation({ summary: 'Delete a tag' })
  async remove(@Param('id') id: string, @SiteId() siteId: string) {
    await this.tagsService.remove(id, siteId);
    return { message: 'Tag deleted successfully' };
  }
}
