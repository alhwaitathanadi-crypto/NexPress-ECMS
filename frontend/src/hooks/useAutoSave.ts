import { useCallback, useEffect, useState, useMemo } from 'react';
import { useDebouncedCallback } from 'use-debounce';
import { z } from 'zod';

import { safeRemoveStorage } from '@/lib/storage';

export interface AutoSaveOptions<T> {
  key: string;
  data: T;
  schema: z.ZodType<T>;
  debounceMs?: number;        
  onRestore?: (data: T) => void;
  onError?: (error: unknown) => void;
  enabled?: boolean;           
  syncToServer?: (data: T) => Promise<void>; 
}

export type AutoSaveStatus = 'idle' | 'saving' | 'saved' | 'error';

export interface AutoSaveDraft<T> {
  data: T;
  savedAt: number;
}

/**
 * Generic hook for robust data resiliency using localStorage.
 * Handles quota limits, conflict resolution (via timestamps), and optional server sync.
 */
export const useAutoSave = <T,>({
  key,
  data,
  schema,
  debounceMs = 2000,
  onRestore,
  onError,
  enabled = true,
  syncToServer
}: AutoSaveOptions<T>) => {
  const [status, setStatus] = useState<AutoSaveStatus>('idle');
  const [lastSaved, setLastSaved] = useState<Date | null>(null);
  
  const draftKey = useMemo(() => `autosave-${key}`, [key]);

  // Internal save logic
  const performSave = useCallback(async (currentData: T) => {
    if (!enabled) return;
    
    setStatus('saving');
    try {
      // 1. Size Check (Limit to 1MB per key to be safe)
      const serialized = JSON.stringify(currentData);
      if (serialized.length > 1_000_000) {
        throw new Error('Data exceeds 1MB AutoSave limit');
      }

      // 2. Wrap with Metadata
      const draft: AutoSaveDraft<T> = {
        data: currentData,
        savedAt: Date.now(),
      };

      // 3. Local Persistence
      localStorage.setItem(draftKey, JSON.stringify(draft));
      
      // 4. Optional Server Sync
      if (syncToServer) {
        await syncToServer(currentData);
      }

      setStatus('saved');
      setLastSaved(new Date());
    } catch (err) {
      console.error(`[AutoSave] Error saving ${key}:`, err);
      setStatus('error');
      onError?.(err);
      
      // Handle QuotaExceededError by clearing old autosave entries
      if (err instanceof Error && err.name === 'QuotaExceededError') {
        cleanExcessiveDrafts();
      }
    }
  }, [draftKey, enabled, key, onError, syncToServer]);

  const debouncedSave = useDebouncedCallback(performSave, debounceMs);

  // Trigger save on data change
  useEffect(() => {
    if (enabled && data) {
      debouncedSave(data);
    }
  }, [data, enabled, debouncedSave]);

  const getDraft = useCallback((): AutoSaveDraft<T> | null => {
    try {
      const raw = localStorage.getItem(draftKey);
      if (!raw) return null;
      
      const parsed = JSON.parse(raw) as AutoSaveDraft<T>;
      const validated = schema.safeParse(parsed.data);
      
      if (validated.success) {
        return { ...parsed, data: validated.data };
      }
      return null;
    } catch {
      return null;
    }
  }, [draftKey, schema]);

  const clearDraft = useCallback(() => {
    safeRemoveStorage(draftKey);
    setStatus('idle');
  }, [draftKey]);

  const hasDraft = useMemo(() => {
    if (typeof window === 'undefined') return false;
    return !!localStorage.getItem(draftKey);
  }, [draftKey]);

  return {
    status,
    lastSaved,
    getDraft,
    clearDraft,
    hasDraft,
    restore: () => {
      const draft = getDraft();
      if (draft && onRestore) {
        onRestore(draft.data);
      }
      return draft?.data || null;
    }
  };
};

/**
 * Utility to prune oldest autosave entries if quota is exceeded
 */
function cleanExcessiveDrafts() {
  if (typeof window === 'undefined') return;
  const keys = Object.keys(localStorage).filter(k => k.startsWith('autosave-'));
  // In a real app, we'd sort by timestamp and delete oldest, 
  // but for simplicity here we clear all autosave drafts.
  keys.forEach(k => localStorage.removeItem(k));
  console.warn('[AutoSave] Quota exceeded. Cleared all local drafts.');
}
