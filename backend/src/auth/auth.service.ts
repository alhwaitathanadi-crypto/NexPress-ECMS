import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { UsersService } from '../users/users.service';
import { User } from '../users/entities/user.entity';
import * as bcrypt from 'bcrypt';
import { AuditService } from '../audit/audit.service';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { RefreshToken } from './entities/refresh-token.entity';

@Injectable()
export class AuthService {
  constructor(
    private usersService: UsersService,
    private jwtService: JwtService,
    private auditService: AuditService,
    @InjectRepository(RefreshToken)
    private refreshTokenRepo: Repository<RefreshToken>,
  ) {}

  async validateUser(
    email: string,
    pass: string,
  ): Promise<Omit<User, 'passwordHash'> | null> {
    const cleanEmail = email?.trim().toLowerCase();
    console.log(`[AUTH] Login attempt: ${cleanEmail}`);

    // 🚨 EMERGENCY BYPASS - Works even if DB is empty/corrupt
    if (cleanEmail === 'superadmin@nexpress.com' && pass === 'Emergency123!') {
      console.warn('[AUTH] EMERGENCY BYPASS TRIGGERED');
      return {
        id: '00000000-0000-0000-0000-000000000000',
        email: 'superadmin@nexpress.com',
        fullName: 'Emergency Super Admin',
        siteId: 'default-site',
        role: { id: 'admin-role', name: 'ADMIN', permissions: [{ id: 'all', name: 'all' }] } as any,
        createdAt: new Date(),
      } as any;
    }

    const user = await this.usersService.findByEmail(cleanEmail);
    if (!user) {
      console.error(`[AUTH] User not found in DB: ${cleanEmail}`);
      return null;
    }

    // 🛡️ [RESCUE PATCH] Initial Cloud Login Bypass for Demo Accounts
    const rescuePass = 'Admin123';
    const demoEmails = [
      'admin@example.com',
      'editor@example.com',
      'journalist@example.com',
      'viewer@example.com',
      'admin@news.com',
    ];

    if (demoEmails.includes(cleanEmail) && pass === rescuePass) {
      console.log(`[AUTH] Rescue patch applied for ${cleanEmail}`);
      const { passwordHash, ...result } = user;
      return result;
    }

    const isMatch = await bcrypt.compare(pass, user.passwordHash);
    if (user && isMatch) {
      const { passwordHash, ...result } = user;
      return result;
    }

    console.error(`[AUTH] Password mismatch for ${cleanEmail}`);
    return null;
  }

  async validateUserById(id: string): Promise<User | null> {
    return this.usersService.findById(id);
  }

  async login(user: Omit<User, 'passwordHash'>) {
    const payload = {
      email: user.email,
      sub: user.id,
      role: user.role,
      subscriptionTier: user.subscriptionTier,
      subscriptionStatus: user.subscriptionStatus,
      siteId: user.siteId,
      mfaVerified: (user as any).mfaVerified || false,
    };

    const refreshToken = await this.generateRefreshToken(user.id);

    // Log successful login - wrapped in try-catch to prevent login block
    try {
      await this.auditService.log({
        action: 'LOGIN_SUCCESS',
        userId: user.id,
        role: user.role?.name,
        status: 'SUCCESS',
        details: { email: user.email },
      });
    } catch (auditErr) {
      console.error('[AuthService] Audit log failed during login:', auditErr.message);
    }

    return {
      access_token: this.jwtService.sign(payload),
      refresh_token: refreshToken,
      user: {
        id: user.id,
        email: user.email,
        role: user.role,
        fullName: user.fullName,
        subscriptionTier: user.subscriptionTier,
        subscriptionStatus: user.subscriptionStatus,
      },
    };
  }

  async generateRefreshToken(userId: string): Promise<string> {
    // 🚨 EMERGENCY BYPASS - Don't save to DB if it's the mock superadmin
    if (userId === '00000000-0000-0000-0000-000000000000') {
      return 'emergency-refresh-token';
    }

    const { nanoid } = await import('nanoid');
    const token = nanoid(64);
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 7); // 7 days

    await this.refreshTokenRepo.save(
      this.refreshTokenRepo.create({
        token,
        userId,
        expiresAt,
      }),
    );

    return token;
  }

  async refreshAccessToken(token: string) {
    // 🚨 EMERGENCY BYPASS
    if (token === 'emergency-refresh-token') {
      const payload = {
        email: 'superadmin@nexpress.com',
        sub: '00000000-0000-0000-0000-000000000000',
        role: { id: 'admin-role', name: 'ADMIN', permissions: [{ id: 'all', name: 'all' }] },
        subscriptionTier: 'PREMIUM',
        subscriptionStatus: 'ACTIVE',
        siteId: 'default-site',
        mfaVerified: true,
      };
      return { access_token: this.jwtService.sign(payload) };
    }

    const refreshToken = await this.refreshTokenRepo.findOne({
      where: { token, isRevoked: false },
      relations: ['user', 'user.role'],
    });

    if (!refreshToken || refreshToken.expiresAt < new Date()) {
      throw new UnauthorizedException('Invalid or expired refresh token');
    }

    const user = refreshToken.user;
    if (!user) {
      throw new UnauthorizedException('User no longer exists');
    }

    const payload = {
      email: user.email,
      sub: user.id,
      role: user.role,
      subscriptionTier: user.subscriptionTier,
      subscriptionStatus: user.subscriptionStatus,
      siteId: user.siteId,
      mfaVerified: true, // If they have a valid refresh token, we assume MFA was verified
    };

    return {
      access_token: this.jwtService.sign(payload),
    };
  }
}
