import { Injectable, CanActivate, ExecutionContext } from '@nestjs/common';
import { SubscriptionsService } from '../../subscriptions/subscriptions.service';
import { ArticlesService } from '../../articles/articles.service';

@Injectable()
export class SubscriptionGuard implements CanActivate {
  constructor(
    private subscriptionsService: SubscriptionsService,
    private articlesService: ArticlesService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const user = request.user;
    const params = request.params;
    const slug = params.slug;
    const id = params.id;

    // 1. Fetch article metadata
    const article = id
      ? await this.articlesService.findOne(id)
      : await this.articlesService.findBySlug(slug);

    if (!article || !article.isPremium) return true;

    // 2. Check subscription status for this site
    const siteId = article.siteId;
    let isSubscribed = false;

    if (user) {
      // Admin bypass
      const roleName = typeof user.role === 'object' ? user.role?.name : user.role;
      if (
        roleName === 'ADMIN' ||
        roleName === 'CHIEF_EDITOR' ||
        roleName === 'EDITOR' ||
        roleName === 'admin' // Support lowercase too
      ) {
        isSubscribed = true;
      } else {
        const subStatus = await this.subscriptionsService.getSubscriptionStatus(
          user.id,
          siteId,
        );
        isSubscribed = subStatus?.hasAccess || false;
      }
    }

    request.subscriptionStatus = {
      isSubscribed,
      isPremium: !!article.isPremium,
    };

    return true;
  }
}
