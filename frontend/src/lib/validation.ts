import { z } from 'zod';

/**
 * Shared Zod schemas for project-wide data validation
 */

// Dashboard Layout Schema
export const LayoutItemSchema = z.object({
  i: z.string(),
  x: z.number(),
  y: z.number(),
  w: z.number(),
  h: z.number(),
  minW: z.number().optional(),
  maxW: z.number().optional(),
  minH: z.number().optional(),
  maxH: z.number().optional(),
  moved: z.boolean().optional(),
  static: z.boolean().optional(),
});

export const LayoutsSchema = z.record(z.string(), z.array(LayoutItemSchema));

// Article Schema (Comprehensive)
export const ArticleSchema = z.object({
  id: z.string().uuid().optional(),
  title: z.string().min(1, "Title is required"),
  subtitle: z.string().optional(),
  content: z.string().optional(),
  excerpt: z.string().optional(),
  featuredImage: z.string().optional(),
  status: z.enum(['DRAFT', 'PUBLISHED', 'PENDING_REVIEW', 'ARCHIVED']).default('DRAFT'),
  categoryId: z.string().optional().nullable(),
  tagIds: z.array(z.string()).default([]),
  authorRefId: z.string().optional().nullable(),
  scheduledFor: z.string().optional().nullable(),
  postToSocial: z.boolean().default(false),
  isPremium: z.boolean().default(false),
  metaTags: z.object({
    focusKeyword: z.string().optional(),
    description: z.string().optional(),
    tags: z.array(z.string()).default([]),
  }).optional(),
  createdAt: z.string().datetime().optional(),
  updatedAt: z.string().datetime().optional(),
});

export type Article = z.infer<typeof ArticleSchema>;
export type Layouts = z.infer<typeof LayoutsSchema>;

// Article Draft Schema (for Auto-save)
export const ArticleDraftSchema = z.object({
  data: ArticleSchema,
  savedAt: z.number(),
  version: z.string().default('1.0'),
});

export type ArticleDraft = z.infer<typeof ArticleDraftSchema>;
