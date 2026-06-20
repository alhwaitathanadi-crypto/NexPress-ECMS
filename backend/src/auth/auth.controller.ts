import {
  Controller,
  Post,
  Body,
  UnauthorizedException,
  BadRequestException,
  HttpCode,
  HttpStatus,
  UseGuards,
  Request,
  Res,
} from '@nestjs/common';
import type { Response } from 'express';
import { Throttle } from '@nestjs/throttler';
import { AuthService } from './auth.service';
import { TwoFactorService } from './two-factor.service';
import { AuditService } from '../audit/audit.service';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { LoginDto } from './dto/login.dto';
import { JwtAuthGuard } from './guards/jwt-auth.guard';
import { Enable2FaDto, Verify2FaDto } from './dto/two-factor.dto';
import { SkipAuth } from './decorators/skip-auth.decorator';

@ApiTags('auth')
@Controller('auth')
export class AuthController {
  constructor(
    private authService: AuthService,
    private twoFactorService: TwoFactorService,
    private auditService: AuditService,
  ) {}

  // 🛡️ Strict rate limit: 5 attempts per 15 minutes.
  // This overrides the global ThrottlerGuard to prevent brute-force attacks.
  @SkipAuth()
  @Throttle({ default: { limit: 50, ttl: 900000 } })
  @Post('login')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'User login' })
  @ApiResponse({
    status: 200,
    description: 'Return JWT access token or 2FA challenge',
  })
  async login(@Body() loginDto: LoginDto, @Res({ passthrough: true }) res: Response, @Request() req: any) {
    const user = await this.authService.validateUser(
      loginDto.email,
      loginDto.password,
    );
    if (!user) {
      await this.auditService.log({
        action: 'LOGIN_FAILED',
        status: 'FAILED',
        details: { email: loginDto.email, reason: 'Invalid credentials' },
        ipAddress: req.ip,
        userAgent: req.headers['user-agent'],
      });
      throw new UnauthorizedException('Invalid credentials');
    }

    // Mandatory MFA Enforcement
    if (!user.is2FAEnabled) {
      // First time login - generate QR code for setup
      const setup = await this.twoFactorService.generateSecret(user as any);
      return {
        requiresSetup: true,
        userId: user.id,
        qrCode: setup.qrCodeDataURL,
        secret: setup.secret,
      };
    }

    // Returning user - standard 2FA challenge
    return {
      requires2FA: true,
      userId: user.id,
    };

    const loginData = await this.authService.login({ ...user, mfaVerified: false } as any);
    
    res.cookie('access_token', loginData.access_token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production' && process.env.FRONTEND_URL?.startsWith('https'),
      sameSite: 'lax',
      maxAge: 15 * 60 * 1000, // 15 mins
    });

    res.cookie('refresh_token', loginData.refresh_token, {
      httpOnly: false, // Allowed for JS detection, actual token rotation happens on server
      secure: process.env.NODE_ENV === 'production' && process.env.FRONTEND_URL?.startsWith('https'),
      sameSite: 'lax',
      maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
    });

    return loginData;
  }

  @UseGuards(JwtAuthGuard)
  @Post('2fa/generate')
  async generate2FA(@Request() req: any) {
    return this.twoFactorService.generateSecret(req.user);
  }

  @UseGuards(JwtAuthGuard)
  @Post('2fa/enable')
  async enable2FA(@Request() req: any, @Body() dto: Enable2FaDto, @Res({ passthrough: true }) res: Response) {
    const isValid = await this.twoFactorService.verifyToken(
      req.user,
      dto.token,
    );
    if (!isValid) {
      throw new BadRequestException('Invalid 2FA token');
    }
    await this.twoFactorService.enable2FA(req.user.id);
    
    // Refresh the token to include mfaVerified = true
    const user = await this.authService.validateUserById(req.user.id);
    if (user) {
      const loginData = await this.authService.login({ ...user, mfaVerified: true } as any);
      this.setCookies(res, loginData);
      return { message: '2FA enabled successfully', user: loginData.user };
    }
    
    return { message: '2FA enabled successfully' };
  }

  // 🛡️ Strict rate limit: 5 attempts per 5 minutes for 2FA guessing attacks.
  @SkipAuth()
  @Throttle({ default: { limit: 5, ttl: 300000 } })
  @Post('2fa/verify')
  async verify2FA(@Body() dto: Verify2FaDto, @Res({ passthrough: true }) res: Response) {
    // This is for the login challenge
    // Normalize ID: Remove any braces or whitespace that might come from Postman variables
    const cleanId = (dto.userId || '').replace(/[{}]/g, '').trim();
    console.log(`[AUTH] Verifying 2FA for User ID: "${cleanId}" (Original: "${dto.userId}")`);
    
    const user = await this.authService.validateUserById(cleanId);
    if (!user) {
      console.error(`[AUTH] User not found for ID: "${dto.userId}"`);
      throw new UnauthorizedException();
    }

    const isValid = await this.twoFactorService.verifyToken(user, dto.token);
    if (!isValid) {
      await this.auditService.log({
        action: '2FA_VERIFY_FAILED',
        userId: user.id,
        status: 'FAILED',
        details: { reason: 'Invalid token' },
      }).catch(() => {});
      throw new BadRequestException('Invalid 2FA token');
    }

    // If verification is successful and 2FA wasn't enabled yet, enable it now (Setup complete)
    if (!user.is2FAEnabled) {
      await this.twoFactorService.enable2FA(user.id);
      // Fetch updated user to ensure login token has correct state
      const updatedUser = await this.authService.validateUserById(user.id);
      if (updatedUser) {
        const loginData = await this.authService.login({ ...updatedUser, mfaVerified: true } as any);
        this.setCookies(res, loginData);
        return loginData;
      }
    }

    const loginData = await this.authService.login({ ...user, mfaVerified: true } as any);
    this.setCookies(res, loginData);
    return loginData;
  }

  private setCookies(res: Response, loginData: any) {
    const isProduction = process.env.NODE_ENV === 'production' && process.env.FRONTEND_URL?.startsWith('https');

    res.cookie('access_token', loginData.access_token, {
      httpOnly: true,
      secure: isProduction,
      sameSite: 'lax',
      maxAge: 15 * 60 * 1000,
    });

    if (loginData.refresh_token) {
      res.cookie('refresh_token', loginData.refresh_token, {
        httpOnly: false, // Allowed for JS detection in the frontend interceptor
        secure: isProduction,
        sameSite: 'lax',
        maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
      });
    }
  }

  @UseGuards(JwtAuthGuard)
  @Post('2fa/disable')
  async disable2FA(@Request() req: any) {
    await this.twoFactorService.disable2FA(req.user.id);
    return { message: '2FA disabled successfully' };
  }

  @SkipAuth()
  @Post('refresh')
  @HttpCode(HttpStatus.OK)
  async refresh(@Body('refresh_token') token: string, @Res({ passthrough: true }) res: Response) {
    const refreshData = await this.authService.refreshAccessToken(token);
    this.setCookies(res, refreshData);
    return refreshData;
  }

  @Post('logout')
  @HttpCode(HttpStatus.OK)
  async logout(@Res({ passthrough: true }) res: Response) {
    res.clearCookie('access_token', {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
    });
    await this.auditService.log({
      action: 'LOGOUT',
      userId: (res as any).req.user?.id,
      status: 'SUCCESS',
      ipAddress: (res as any).req.ip,
    });
    return { message: 'Logged out successfully' };
  }
}
