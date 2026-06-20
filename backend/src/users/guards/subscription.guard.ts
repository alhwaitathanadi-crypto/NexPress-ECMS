import {
  Injectable,
  CanActivate,
  ExecutionContext,
  ForbiddenException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import {
  SubscriptionTier,
  SubscriptionStatus,
} from '../enums/subscription.enum';

@Injectable()
export class SubscriptionGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const isPublic = this.reflector.get<boolean>(
      'isPublic',
      context.getHandler(),
    );
    if (isPublic) return true;

    const { user } = context.switchToHttp().getRequest();
    if (!user) return false;

    // Admins always have access
    if (
      user.role === 'ADMIN' ||
      user.subscriptionTier === SubscriptionTier.ADMIN
    ) {
      return true;
    }

    // Check if user has active PRO subscription
    const hasActiveSubscription =
      user.subscriptionTier === SubscriptionTier.PRO &&
      user.subscriptionStatus === SubscriptionStatus.ACTIVE;

    if (!hasActiveSubscription) {
      throw new ForbiddenException(
        'يتطلب هذا المحتوى اشتراكاً نشطاً (Premium).',
      );
    }

    return true;
  }
}
