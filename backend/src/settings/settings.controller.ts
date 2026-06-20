import { Controller, Get, Body, Patch, UseGuards } from '@nestjs/common';
import { SettingsService } from './settings.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { RequirePermissions } from '../auth/decorators/permissions.decorator';
import { PERMISSIONS } from '../users/constants/permissions.constant';

@Controller('settings')
@UseGuards(JwtAuthGuard, RolesGuard)
export class SettingsController {
  constructor(private readonly settingsService: SettingsService) {}

  @Get()
  @RequirePermissions(PERMISSIONS.SETTINGS_MANAGE)
  findAll() {
    return this.settingsService.findAll();
  }

  @Patch()
  @RequirePermissions(PERMISSIONS.SETTINGS_MANAGE)
  async update(@Body() updateSettingsDto: any) {
    if (!updateSettingsDto || typeof updateSettingsDto !== 'object') {
      return { success: false, message: 'Invalid payload' };
    }
    const keys = Object.keys(updateSettingsDto);
    const promises = keys.map((key) =>
      this.settingsService.update(key, updateSettingsDto[key]),
    );
    return Promise.all(promises);
  }
}
