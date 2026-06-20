"use client";

import React, {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback
} from 'react';

type Theme = 'light' | 'dark';

interface ThemeContextType {
  theme: Theme;
  toggleTheme: () => void;
  mounted: boolean; // ✅ أضفنا mounted للخارج
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

// ✅ قراءة الـ theme قبل React مباشرة
function getInitialTheme(): Theme {
  if (typeof window === 'undefined') return 'light'; // SSR
  try {
    const saved = localStorage.getItem('theme') as Theme | null;
    if (saved === 'light' || saved === 'dark') return saved;
    return window.matchMedia('(prefers-color-scheme: dark)').matches
      ? 'dark'
      : 'light';
  } catch {
    return 'light';
  }
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  // ✅ useState مع initializer function - يقرأ مرة واحدة فقط
  const [theme, setTheme] = useState<Theme>('light');
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    // ✅ قراءة الـ theme فور mount
    const initial = getInitialTheme();
    setTheme(initial);

    // ✅ تطبيق على DOM فوراً
    document.documentElement.classList.toggle('dark', initial === 'dark');

    setMounted(true);
  }, []);

  useEffect(() => {
    if (!mounted) return;
    // ✅ تحديث DOM و localStorage عند كل تغيير
    document.documentElement.classList.toggle('dark', theme === 'dark');
    localStorage.setItem('theme', theme);
  }, [theme, mounted]);

  const toggleTheme = useCallback(() => {
    setTheme(prev => prev === 'light' ? 'dark' : 'light');
  }, []);

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme, mounted }}>
      {/* ✅ لا نخفي children - نتركهم يظهرون */}
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (context === undefined) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
}
