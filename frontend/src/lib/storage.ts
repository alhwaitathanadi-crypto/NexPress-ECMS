import { z } from 'zod';

/**
 * Safe localStorage wrapper with Zod validation Support
 */
export const safeGetStorage = <T,>(key: string, fallback: T, schema?: z.ZodType<T>): T => {
  try {
    if (typeof window === 'undefined') return fallback;
    const saved = localStorage.getItem(key);
    if (!saved) return fallback;
    
    const parsed = JSON.parse(saved);
    if (schema) {
      const validated = schema.safeParse(parsed);
      if (validated.success) return validated.data;
      console.warn(`[Storage] Validation failed for ${key}, using fallback.`, validated.error);
      return fallback;
    }
    return parsed as T;
  } catch (e) {
    console.warn(`[Storage] Failed to read ${key}:`, e);
    return fallback;
  }
};

export const safeSetStorage = <T,>(key: string, value: T): void => {
  try {
    if (typeof window === 'undefined') return;
    localStorage.setItem(key, JSON.stringify(value));
  } catch (e) {
    console.warn(`[Storage] Failed to write ${key}:`, e);
  }
};

export const safeRemoveStorage = (key: string): void => {
  try {
    if (typeof window === 'undefined') return;
    localStorage.removeItem(key);
  } catch (e) {
    console.warn(`[Storage] Failed to remove ${key}:`, e);
  }
};
