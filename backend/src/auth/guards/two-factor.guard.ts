import {
  Injectable,
  CanActivate,
  ExecutionContext,
  UnauthorizedException,
  ForbiddenException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';

@Injectable()
export class TwoFactorGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const isPublic = this.reflector.getAllAndOverride<boolean>('isPublic', [
      context.getHandler(),
      context.getClass(),
    ]);

    if (isPublic) {
      return true;
    }

    const request = context.switchToHttp().getRequest();
    const user = request.user;

    if (!user) {
      return true;
    }

    // MANDATORY MFA: Check if MFA is verified in the token for ALL users.
    if (!user.mfaVerified) {
      // Allow access to 2FA setup routes and profile settings even if not verified
      // This allows users to enable MFA if it's currently disabled
      const path = request.url;
      if (
        path.includes('/auth/2fa/') || 
        path.includes('/auth/login') || 
        path.includes('/auth/logout') ||
        path.includes('/auth/refresh') ||
        path.includes('/profile') || // Allow all profile-related routes
        path.includes('/api/auth/2fa/generate') ||
        path.includes('/api/auth/2fa/enable') ||
        path.includes('/subscriptions/status') ||
        path.includes('/users/me') ||
        path.includes('/sites') ||
        path.includes('/notifications')
      ) {
        return true;
      }

      throw new ForbiddenException('MFA verification required');
    }

    return true;
  }
}
