import { Controller, Post, Body, Get, Query } from '@nestjs/common';
import { TenantsService } from './tenants.service';
import { RegisterTenantDto } from './dto/register-tenant.dto';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { SkipAuth } from '../auth/decorators/skip-auth.decorator';

@ApiTags('tenants')
@Controller('tenants')
export class TenantsController {
  constructor(private readonly tenantsService: TenantsService) {}

  @SkipAuth()
  @Post('register')
  @ApiOperation({ summary: 'Register a new tenant/newspaper site' })
  async register(@Body() dto: RegisterTenantDto) {
    return this.tenantsService.register(dto);
  }

  @SkipAuth()
  @Get('check-availability')
  @ApiOperation({ summary: 'Check if a subdomain/domain is available' })
  async checkAvailability(@Query('domain') domain: string) {
    return this.tenantsService.checkAvailability(domain);
  }
}
