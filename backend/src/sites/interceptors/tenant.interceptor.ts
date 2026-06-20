import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
  BadRequestException,
} from '@nestjs/common';
import { Observable } from 'rxjs';

@Injectable()
export class TenantInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const request = context.switchToHttp().getRequest();

    // 1. Extract Site ID from User (Authenticated), Header (X-Site-Id), or Hostname (Public)
    const siteId =
      request.user?.siteId ||
      request.headers['x-site-id'] ||
      this.getSiteIdFromHost(request.hostname);

    if (!siteId && !this.isPublicPath(request.path)) {
      // For now, we allow development without siteId, but in strict mode we'd throw:
      // throw new BadRequestException('Site context is missing (X-Site-Id header required)');
    }

    // 2. Attach to request object for use in controllers/services
    request['siteId'] = siteId;

    return next.handle();
  }

  private getSiteIdFromHost(hostname: string): string | null {
    // Logic to map hostname (e.g., site1.com) to a Site ID
    // For now, we'll rely on the header for simplicity in development
    return null;
  }

  private isPublicPath(path: string): boolean {
    const publicPaths = [
      '/api/auth/login',
      '/api/auth/register',
      '/api/health',
      '/api/docs',
    ];
    return publicPaths.some((p) => path.startsWith(p));
  }
}
