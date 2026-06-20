export interface Permission {
  id: string;
  name: string;
  description?: string;
  resource?: string;
  action?: string;
}

export interface Role {
  id: string;
  name: string;
  description?: string;
  permissions: (Permission | string)[];
  createdAt?: string;
  updatedAt?: string;
}

// User shape as used by users management pages
export interface User {
  id: string;
  fullName: string;
  email: string;
  role?: Role | string;
  roleId?: string;
  isActive?: boolean;
  createdAt: string;
}
