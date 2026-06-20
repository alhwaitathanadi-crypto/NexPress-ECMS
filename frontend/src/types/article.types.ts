export type ArticleStatus = 'PUBLISHED' | 'APPROVED' | 'DRAFT' | 'PENDING_REVIEW' | 'REJECTED';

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

export interface ArticleAuthor {
  id: string;
  fullName?: string;
  email?: string;
  avatar?: string;
}

export interface AuthorRef {
  id: string;
  name: string;
  avatar?: string;
}

export interface Article {
  id: string;
  title: string;
  slug: string;
  status: ArticleStatus | string;
  content: string;
  excerpt?: string;
  views: number;
  authorId: string;
  author?: ArticleAuthor;
  authorRefId?: string;
  authorRef?: AuthorRef;
  categoryId?: string;
  category?: Category;
  tags?: Tag[];
  featuredImage?: string;
  scheduledFor?: string;
  scheduledAt?: string;
  isScheduled?: boolean;
  publishedAt?: string;
  createdAt: string;
  updatedAt: string;
}
