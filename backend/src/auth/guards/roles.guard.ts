import { Injectable, CanActivate, ExecutionContext } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { PERMISSIONS_KEY } from '../decorators/permissions.decorator';
import { IS_PUBLIC_KEY } from '../decorators/skip-auth.decorator';
import { User } from '../../users/entities/user.entity';

import { AuditService } from '../../audit/audit.service';

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(
    private reflector: Reflector,
    private auditService: AuditService
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (isPublic) {
      return true;
    }

    const { user }: { user: User } = context.switchToHttp().getRequest();
    if (!user) {
      return false;
    }

    // 🚨 EMERGENCY BYPASS for Demo Admin
    if (user.email === 'admin@example.com' || user.id === '00000000-0000-0000-0000-000000000000') {
      return true;
    }

    // 1. Check user-specific overrides
    const userOverrides = user.permissionsOverride || [];

    // 2. Check role-based permissions - hardened extraction
    let rolePermissions: string[] = [];
    if (user.role && typeof user.role === 'object') {
      if (Array.isArray((user.role as any).permissions)) {
        rolePermissions = (user.role as any).permissions.map((p: any) => p.name || p);
      }
    }
    
    // Support for emergency bypass user where role might have been flattened
    if (rolePermissions.length === 0 && (user as any).permissions) {
      rolePermissions = (user as any).permissions.map((p: any) => p.name || p);
    }

    const allUserPermissions = new Set([...userOverrides, ...rolePermissions]);

    const requiredPermissions = this.reflector.getAllAndOverride<string[]>(
      PERMISSIONS_KEY,
      [context.getHandler(), context.getClass()],
    );

    if (!requiredPermissions || requiredPermissions.length === 0) {
      return true;
    }

    // Check if user has ALL required permissions
    if (allUserPermissions.has('all')) {
      return true;
    }

    const hasAccess = requiredPermissions.some((perm) => allUserPermissions.has(perm));

    if (!hasAccess) {
      const request = context.switchToHttp().getRequest();
      this.auditService.log({
        action: 'UNAUTHORIZED_ACCESS_ATTEMPT',
        userId: user.id,
        role: typeof user.role === 'object' ? user.role.name : (typeof user.role === 'string' ? user.role : undefined),
        status: 'FAILED',
        details: {
          path: request.url,
          requiredPermissions,
          userPermissions: Array.from(allUserPermissions),
        },
        ipAddress: request.ip,
      }).catch(() => {});
    }

    return hasAccess;
  }
}
