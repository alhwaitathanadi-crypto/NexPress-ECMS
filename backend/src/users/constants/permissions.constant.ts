export const PERMISSIONS = {
  // User Management
  USERS_VIEW: 'users.view',
  USERS_MANAGE: 'users.manage',
  ROLES_MANAGE: 'roles.manage',

  // Article Management
  ARTICLES_VIEW: 'articles.view',
  ARTICLES_CREATE: 'articles.create',
  ARTICLES_EDIT_OWN: 'articles.edit_own',
  ARTICLES_EDIT_ANY: 'articles.edit_any',
  ARTICLES_PUBLISH: 'articles.publish',
  ARTICLES_DELETE: 'articles.delete',
  ARTICLES_APPROVE: 'articles.approve',
  ARTICLES_REJECT: 'articles.reject',
  ARTICLES_SUBMIT: 'articles.submit',

  // Tasks
  TASKS_VIEW: 'tasks.view',
  TASKS_CREATE: 'tasks.create',
  TASKS_READ: 'tasks.read',
  TASKS_UPDATE: 'tasks.update',
  TASKS_DELETE: 'tasks.delete',
  TASKS_ASSIGN: 'tasks.assign',
  TASKS_MANAGE: 'tasks.manage',

  // Media
  MEDIA_MANAGE: 'media.manage',

  // SEO
  SEO_OPTIMIZE: 'seo.optimize',

  // Social Media
  SOCIAL_POST: 'social.post',

  // Platform & Settings
  PLATFORM_CONFIG_MANAGE: 'platform.config_manage',
  SECURITY_SETTINGS_MANAGE: 'security.settings_manage',
  AUDIT_LOGS_VIEW: 'audit_logs.view',
  SYSTEM_MAINTAIN: 'system.maintain',
  SETTINGS_MANAGE: 'settings.manage',
  NEWSLETTER_MANAGE: 'newsletter.manage',
};

export type PermissionType = (typeof PERMISSIONS)[keyof typeof PERMISSIONS];
