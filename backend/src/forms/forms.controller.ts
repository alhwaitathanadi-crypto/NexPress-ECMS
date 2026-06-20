import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  UseGuards,
  Req,
} from '@nestjs/common';
import { FormsService } from './forms.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { RequirePermissions } from '../auth/decorators/permissions.decorator';
import { PERMISSIONS } from '../users/constants/permissions.constant';
import type { Request } from 'express';

@Controller('forms')
export class FormsController {
  constructor(private readonly formsService: FormsService) {}

  @Get()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @RequirePermissions(PERMISSIONS.SETTINGS_MANAGE)
  findAll() {
    return this.formsService.findAll();
  }

  @Get(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @RequirePermissions(PERMISSIONS.SETTINGS_MANAGE)
  findOne(@Param('id') id: string) {
    return this.formsService.findOne(id);
  }

  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @RequirePermissions(PERMISSIONS.SETTINGS_MANAGE)
  create(@Body() data: any) {
    return this.formsService.create(data);
  }

  @Put(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @RequirePermissions(PERMISSIONS.SETTINGS_MANAGE)
  update(@Param('id') id: string, @Body() data: any) {
    return this.formsService.update(id, data);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @RequirePermissions(PERMISSIONS.SETTINGS_MANAGE)
  remove(@Param('id') id: string) {
    return this.formsService.remove(id);
  }

  @Post(':id/submit')
  submit(@Param('id') id: string, @Body() data: any, @Req() req: Request) {
    const metadata = {
      ip: req.ip,
      userAgent: req.headers['user-agent'],
      referer: req.headers['referer'],
    };
    return this.formsService.submit(id, data, metadata);
  }

  @Get(':id/submissions')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @RequirePermissions(PERMISSIONS.SETTINGS_MANAGE)
  findSubmissions(@Param('id') id: string) {
    return this.formsService.findSubmissions(id);
  }
}
