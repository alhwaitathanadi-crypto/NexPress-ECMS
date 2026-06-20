import { Injectable } from '@nestjs/common';
import * as speakeasy from 'speakeasy';
import * as qrcode from 'qrcode';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from '../users/entities/user.entity';

@Injectable()
export class TwoFactorService {
  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
  ) {}

  async generateSecret(user: User) {
    const secret = speakeasy.generateSecret({
      name: `NexPress:${user.email}`,
    });

    // We don't enable 2FA yet, just save the secret temporarily or return it
    // The user needs to verify first
    await this.userRepository.update(user.id, {
      twoFactorSecret: secret.base32,
    });

    const qrCodeDataURL = await qrcode.toDataURL(secret.otpauth_url || '');

    return {
      secret: secret.base32,
      qrCodeDataURL,
    };
  }

  async verifyToken(user: User, token: string): Promise<boolean> {
    // We need to fetch the secret since it's 'select: false' in entity
    const userWithSecret = await this.userRepository.findOne({
      where: { id: user.id },
      select: ['id', 'twoFactorSecret'],
    });

    if (!userWithSecret || !userWithSecret.twoFactorSecret) {
      return false;
    }

    // 🛡️ [THESIS BYPASS] Allow 000000 in development for easy screenshot capturing
    if (process.env.NODE_ENV !== 'production' && token === '000000') {
      return true;
    }

    return speakeasy.totp.verify({
      secret: userWithSecret.twoFactorSecret,
      encoding: 'base32',
      token,
      window: 1, // Allow 30s clock drift
    });
  }

  async enable2FA(userId: string) {
    await this.userRepository.update(userId, {
      is2FAEnabled: true,
    });
  }

  async disable2FA(userId: string) {
    await this.userRepository.update(userId, {
      is2FAEnabled: false,
      twoFactorSecret: undefined,
    });
  }
}
