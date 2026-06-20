import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
  Query,
  NotFoundException,
  HttpStatus,
  HttpCode,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { SitesService } from './sites.service';
import { CreateSiteDto } from './dto/create-site.dto';
import { UpdateSiteDto } from './dto/update-site.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { RequirePermissions } from '../auth/decorators/permissions.decorator';
import { PERMISSIONS } from '../users/constants/permissions.constant';
import { Site } from './entities/site.entity';
import { SkipAuth } from '../auth/decorators/skip-auth.decorator';

@ApiTags('sites')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('sites')
export class SitesController {
  constructor(private readonly sitesService: SitesService) {}

  @SkipAuth()
  @Get('lookup')
  @ApiOperation({ summary: 'Lookup site by domain' })
  async lookup(@Query('domain') domain: string) {
    console.log(`[SitesController] Looking up site for domain: "${domain}"`);
    const site = await this.sitesService.findByDomain(domain);
    if (!site) {
      console.warn(`[SitesController] Site not found for domain: "${domain}"`);
      throw new NotFoundException('Site not found for this domain');
    }
    return site;
  }

  @Post()
  @RequirePermissions(PERMISSIONS.SETTINGS_MANAGE)
  @ApiOperation({ summary: 'Create a new site' })
  @ApiResponse({
    status: 201,
    description: 'The site has been successfully created.',
    type: Site,
  })
  create(@Body() createSiteDto: CreateSiteDto) {
    return this.sitesService.create(createSiteDto);
  }

  @Get()
  @RequirePermissions(PERMISSIONS.SETTINGS_MANAGE)
  @ApiOperation({ summary: 'Get all sites' })
  @ApiResponse({ status: 200, description: 'Return all sites.', type: [Site] })
  findAll() {
    return this.sitesService.findAll();
  }

  @SkipAuth()
  @Get(':id')
  @ApiOperation({ summary: 'Get a site by id' })
  @ApiResponse({ status: 200, description: 'Return the site.', type: Site })
  findOne(@Param('id') id: string) {
    return this.sitesService.findOne(id);
  }

  @Patch(':id')
  @RequirePermissions(PERMISSIONS.SETTINGS_MANAGE)
  @ApiOperation({ summary: 'Update a site' })
  @ApiResponse({
    status: 200,
    description: 'The site has been successfully updated.',
    type: Site,
  })
  update(@Param('id') id: string, @Body() updateSiteDto: UpdateSiteDto) {
    return this.sitesService.update(id, updateSiteDto);
  }

  @Patch(':id/branding')
  @RequirePermissions(PERMISSIONS.SETTINGS_MANAGE)
  @ApiOperation({ summary: 'Update site branding (Logo, Colors, Fonts, CSS)' })
  async updateBranding(@Param('id') id: string, @Body() brandingData: any) {
    return this.sitesService.updateBranding(id, brandingData);
  }

  @Post(':id/verify-domain')
  @RequirePermissions(PERMISSIONS.SETTINGS_MANAGE)
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Verify custom domain CNAME record' })
  async verifyDomain(@Param('id') id: string) {
    const isVerified = await this.sitesService.verifyDomain(id);
    return { verified: isVerified };
  }

  @Delete(':id')
  @RequirePermissions(PERMISSIONS.SETTINGS_MANAGE)
  @ApiOperation({ summary: 'Delete a site' })
  @ApiResponse({
    status: 204,
    description: 'The site has been successfully deleted.',
  })
  remove(@Param('id') id: string) {
    return this.sitesService.remove(id);
  }
}
