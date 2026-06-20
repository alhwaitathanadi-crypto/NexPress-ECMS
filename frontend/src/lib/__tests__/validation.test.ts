import { describe, it, expect } from 'vitest';

import { ArticleSchema } from '../validation';

describe('validation.ts schemas', () => {
  it('should validate a valid article', () => {
    const validArticle = {
      title: 'Valid Title',
      content: 'Some content here',
      status: 'PUBLISHED',
      tagIds: ['tag1', 'tag2'],
    };

    const result = ArticleSchema.safeParse(validArticle);
    expect(result.success).toBe(true);
  });

  it('should fail if title is an empty string', () => {
    const invalidArticle = {
      title: '',
      content: 'Some content here',
    };

    const result = ArticleSchema.safeParse(invalidArticle);
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0]?.message).toBe('Title is required');
    }
  });

  it('should fail if title is missing entirely', () => {
    const invalidArticle = {
      content: 'Some content here',
    };

    const result = ArticleSchema.safeParse(invalidArticle);
    expect(result.success).toBe(false);
  });

  it('should use default values for status and arrays', () => {
    const minimalArticle = {
      title: 'Minimal Title',
    };

    const result = ArticleSchema.parse(minimalArticle);
    expect(result.status).toBe('DRAFT');
    expect(result.tagIds).toEqual([]);
    expect(result.postToSocial).toBe(false);
  });

  it('should fail if status is invalid', () => {
    const invalidArticle = {
      title: 'Title',
      status: 'INVALID_STATUS',
    };

    const result = ArticleSchema.safeParse(invalidArticle);
    expect(result.success).toBe(false);
  });
});
