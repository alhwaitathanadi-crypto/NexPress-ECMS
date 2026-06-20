import { describe, it, expect, beforeEach, vi } from 'vitest';
import { z } from 'zod';

import { safeGetStorage, safeSetStorage } from '../storage';

describe('storage.ts utilities', () => {
  beforeEach(() => {
    // Clear localStorage before each test
    localStorage.clear();
    vi.clearAllMocks();
  });

  it('should save and retrieve a string correctly', () => {
    safeSetStorage('test-key', 'test-value');
    const result = safeGetStorage('test-key', 'fallback');
    expect(result).toBe('test-value');
  });

  it('should return fallback if key does not exist', () => {
    const result = safeGetStorage('non-existent', 'fallback');
    expect(result).toBe('fallback');
  });

  it('should work with JSON objects', () => {
    const obj = { id: 1, name: 'Test' };
    safeSetStorage('test-obj', obj);
    const result = safeGetStorage('test-obj', null);
    expect(result).toEqual(obj);
  });

  it('should validate data using Zod schema if provided', () => {
    const schema = z.object({ id: z.number() });
    
    // Valid data
    safeSetStorage('valid-data', { id: 123 });
    const validResult = safeGetStorage('valid-data', { id: 0 }, schema);
    expect(validResult).toEqual({ id: 123 });

    // Invalid data
    safeSetStorage('invalid-data', { id: 'not-a-number' });
    const invalidResult = safeGetStorage('invalid-data', { id: 0 }, schema);
    expect(invalidResult).toEqual({ id: 0 }); // Should return fallback
  });

  it('should handle JSON parse errors gracefully', () => {
    localStorage.setItem('corrupt-key', 'not-json{');
    const result = safeGetStorage('corrupt-key', 'fallback');
    expect(result).toBe('fallback');
  });
});
