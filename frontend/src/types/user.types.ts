export interface Permission {
  id: string;
  name: string;
  description?: string;
}

export interface Role {
  id: string;
  name: string;
  description?: string;
  permissions: Permission[] | string[];
}

export interface User {
  id: string;
  fullName: string;
  email: string;
  avatar?: string;
  bio?: string;
  siteId?: string;
  roleId?: string;
  role: Role | string | null;
  permissionsOverride?: string[];
  subscriptionTier?: string;
  subscriptionStatus?: string;
  is2FAEnabled?: boolean;
  mfaVerified?: boolean;
  pushToken?: string;
  settings?: {
    bio?: string;
    avatar?: string;
    socialLinks?: {
      twitter?: string;
      facebook?: string;
      linkedin?: string;
    };
    social?: {
      x?: string;
      linkedin?: string;
    };
    preferences?: {
      language?: string;
      theme?: string;
      notifications?: {
        enabled: boolean;
        articleStatus: boolean;
        articleComment: boolean;
        mentions: boolean;
        systemAlerts: boolean;
      };
    };
  };
  createdAt: string;
  updatedAt?: string;
}
