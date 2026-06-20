'use client';

import { useMemo } from 'react';

/**
 * A boilerplate hook for widget-level permissions.
 * In a real app, this would check the user's role/permissions from an AuthContext.
 */
export function useWidgetPermissions() {
  // Mocking user permissions for now
  // This could come from a global state/context
  const userPermissions = useMemo(() => ['view_analytics', 'view_articles', 'manage_tasks'], []);

  const canViewWidget = (widgetId: string, requiredPermissions?: string[]) => {
    if (!requiredPermissions || requiredPermissions.length === 0) return true;
    return requiredPermissions.every(p => userPermissions.includes(p));
  };

  return { canViewWidget, userPermissions };
}
