"use client";

import { useRouter } from 'next/navigation';
import { useLocale } from 'next-intl';
import { useEffect } from 'react';

interface ShortcutOptions {
  onSave?: () => void;
  onSearch?: () => void;
}

export function useKeyboardShortcuts({ onSave, onSearch }: ShortcutOptions = {}) {
  const router = useRouter();
  const locale = useLocale();

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const isMac = navigator.platform.toUpperCase().indexOf('MAC') >= 0;
      const modifier = isMac ? e.metaKey : e.ctrlKey;

      // 1. New Article (Mod + N)
      if (modifier && e.key === 'n') {
        e.preventDefault();
        router.push(`/${locale}/dashboard/articles/new`);
      }

      // 2. Global Search (Mod + K)
      if (modifier && e.key === 'k') {
        e.preventDefault();
        onSearch?.();
      }

      // 3. Save (Mod + S)
      if (modifier && e.key === 's') {
        if (onSave) {
          e.preventDefault();
          onSave();
        }
      }

      // 4. Go Home (Mod + H)
      if (modifier && e.key === 'h') {
        e.preventDefault();
        router.push(`/${locale}/dashboard`);
      }

      // 5. Toggle Sidebar (Mod + B)
      if (modifier && e.key === 'b') {
        e.preventDefault();
        // This would require dispatching a UI event or using a global state
        window.dispatchEvent(new CustomEvent('toggle-sidebar'));
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [router, locale, onSave, onSearch]);
}
