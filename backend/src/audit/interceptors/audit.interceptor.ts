import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';
import { AuditService } from '../audit.service';

@Injectable()
export class AuditInterceptor implements NestInterceptor {
  constructor(private readonly auditService: AuditService) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    const request = context.switchToHttp().getRequest();
    const { method, url } = request;

    // Mutation logging logic
    const isMutation = ['POST', 'PATCH', 'DELETE'].includes(method);
    const isAuthPath = url.includes('/auth/') || url.includes('/audit');

    return next.handle().pipe(
      tap({
        next: (data) => {
          // Log successful mutations (except auth/audit)
          if (isMutation && !isAuthPath) {
            this.logAction(request, data, 'SUCCESS');
          }
        },
        error: (error) => {
          // Log ALL failures (security events, errors, unauthorized access)
          this.logAction(request, error, 'FAILED');
        },
      }),
    );
  }

  private logAction(request: any, responseData: any, status: string) {
    const { method, url, body, user, ip, headers, siteId } = request;
    
    // Map internal technical routes to friendly action names for the audit trail
    let action = `${method} ${url}`;
    if (url.includes('/articles')) {
      if (method === 'POST') action = 'ARTICLE_CREATED';
      else if (method === 'PATCH') action = 'ARTICLE_UPDATED';
      else if (method === 'DELETE') action = 'ARTICLE_DELETED';
    } else if (url.includes('/tasks')) {
      if (method === 'POST') action = 'TASK_CREATED';
      else if (method === 'PATCH') action = 'TASK_UPDATED';
      else if (method === 'DELETE') action = 'TASK_DELETED';
    } else if (url.includes('/users')) {
      if (method === 'PATCH' && body?.roleId) action = 'USER_ROLE_CHANGED';
      else if (method === 'POST') action = 'USER_CREATED';
    } else if (url.includes('/auth/login')) {
      action = status === 'SUCCESS' ? 'LOGIN_SUCCESS' : 'LOGIN_FAILED';
    } else if (url.includes('/auth/mfa/verify')) {
      action = 'MFA_VERIFIED';
    }

    const entityType = url.split('/')[2] || 'CORE';
    const entityId = responseData?.id || (body && typeof body === 'object' ? (body as any).id : null) || request.params?.id;

    this.auditService
      .log({
        action,
        entityType: entityType.toUpperCase(),
        entityId,
        details: {
          path: url,
          method,
          body: this.sanitizeBody(body),
          params: request.params,
          query: request.query,
          error: status === 'FAILED' ? (responseData?.message || responseData?.response?.message || 'Unknown error') : undefined,
        },
        userId: user?.id,
        siteId: siteId || user?.siteId || 'default-site',
        role: typeof user?.role === 'object' ? user.role.name : (typeof user?.role === 'string' ? user.role : undefined),
        status,
        ipAddress: ip || request.connection?.remoteAddress,
        userAgent: headers ? headers['user-agent'] : undefined,
      })
      .catch((err) => console.error('Audit Log saving failed:', err.message));
  }

  private sanitizeBody(
    body: Record<string, unknown>,
  ): Record<string, unknown> | null {
    if (!body) return null;
    const sanitized = { ...body };
    // Remove sensitive fields
    delete sanitized.password;
    delete sanitized.token;
    return sanitized;
  }
}
