import { Moon, Sun } from 'lucide-react';

import { useTheme } from '@/context/ThemeContext';

export default function ThemeToggle() {
  const { theme, toggleTheme, mounted } = useTheme();

  if (!mounted) {
    return (
      <div className="w-[36px] h-[36px] rounded-full bg-slate-200 dark:bg-slate-800 animate-pulse" />
    );
  }

  return (
    <button
      onClick={toggleTheme}
      className={`flex shrink-0 items-center justify-center rounded-full w-[36px] h-[36px] transition-all duration-300 ease-in-out border-0 ${
        theme === 'dark' ? 'bg-[#f1f5f9] text-[#0f172a]' : 'bg-[#1e293b] text-[#f1f5f9]'
      }`}
      title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
    >
      {theme === 'dark' ? <Moon size={18} /> : <Sun size={18} />}
    </button>
  );
}
