/**
 * Unified API Types for NexPress (Synced with Frontend)
 */

export interface Role {
  id: string;
  name: string;
  permissions: string[];
}

export interface User {
  id: string;
  fullName: string;
  email: string;
  avatar?: string;
  bio?: string;
  role: Role | string | null;
  siteId: string;
  createdAt: string;
  updatedAt?: string;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  color: string;
  description?: string;
}

export interface Tag {
  id: string;
  name: string;
  slug: string;
}

export interface Asset {
  id: string;
  filename: string;
  url: string;
  mimeType: string;
  size: number;
  altText: string | null;
  createdAt: string;
}

export interface Article {
  id: string;
  title: string;
  slug: string;
  status: 'DRAFT' | 'PENDING_REVIEW' | 'APPROVED' | 'PUBLISHED' | 'REJECTED';
  content: string;
  excerpt?: string;
  views: number;
  authorId: string;
  author?: User;
  categoryId?: string;
  category?: Category;
  tags?: Tag[];
  featuredImage?: string;
  isLocked?: boolean;
  isPremium?: boolean;
  scheduledFor?: string;
  publishedAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data?: T;
  code?: string;
  timestamp: string;
  path?: string;
}
