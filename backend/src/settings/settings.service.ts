import { Injectable, OnModuleInit } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { SystemSetting } from './entities/system-setting.entity';

@Injectable()
export class SettingsService implements OnModuleInit {
  private cache: Map<string, unknown> = new Map();

  constructor(
    @InjectRepository(SystemSetting)
    private settingsRepository: Repository<SystemSetting>,
  ) {}

  async onModuleInit() {
    // Ensure 'api_keys' exists
    const exists = await this.settingsRepository.findOne({
      where: { key: 'api_keys' },
    });
    if (!exists) {
      await this.settingsRepository.save({
        key: 'api_keys',
        value: {
          openai: '',
          gemini: '',
          twitter: '',
          googleTrends: '',
        },
      });
    }
  }

  async findAll(): Promise<SystemSetting[]> {
    return this.settingsRepository.find();
  }

  async findOne(key: string): Promise<SystemSetting | null> {
    if (this.cache.has(key)) {
      return { key, value: this.cache.get(key) } as SystemSetting;
    }
    const setting = await this.settingsRepository.findOne({ where: { key } });
    if (setting) {
      this.cache.set(key, setting.value);
    }
    return setting;
  }

  async update(key: string, value: unknown): Promise<SystemSetting> {
    this.cache.set(key, value); // Update cache immediately
    const setting = await this.settingsRepository.findOne({ where: { key } });
    if (setting) {
      setting.value = value as any;
      return this.settingsRepository.save(setting);
    } else {
      return this.settingsRepository.save({ key, value: value as any });
    }
  }
}
