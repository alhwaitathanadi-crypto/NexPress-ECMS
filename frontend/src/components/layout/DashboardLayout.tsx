import { useEffect } from 'react';

import { DEFAULT_SITE_ID } from '@/constants';
import { SiteProvider } from '@/context/SiteContext';
import { useUI } from '@/context/UIContext';
import { cn } from '@/lib/utils';

import { SiteThemeProvider } from '../providers/SiteThemeProvider';
import CommandPalette from '../search/CommandPalette';

import Header from './Header';
import Sidebar from './Sidebar';


import { AnimatePresence } from 'framer-motion';

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { isSidebarCollapsed, isSearchOpen, setSearchOpen, toggleSearch } = useUI();

  // Keyboard Shortcuts (Cmd+K / Ctrl+K)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        toggleSearch();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [toggleSearch]);

  return (
    <SiteProvider siteId={DEFAULT_SITE_ID}>
      <SiteThemeProvider>
        <div className="flex min-h-screen bg-background text-foreground selection:bg-primary/30 overflow-hidden">
          <Sidebar />
          <div 
            className={cn(
              "flex-1 flex flex-col min-w-0 transition-all duration-300 ease-in-out",
              isSidebarCollapsed ? "ml-0" : "ml-0"
            )}
          >
            <Header />
            <main className="flex-1 p-8 overflow-y-auto">
              {children}
            </main>
          </div>

          <AnimatePresence>
            {isSearchOpen && (
              <CommandPalette 
                isOpen={isSearchOpen} 
                onClose={() => setSearchOpen(false)} 
              />
            )}
          </AnimatePresence>
        </div>
      </SiteThemeProvider>
    </SiteProvider>
  );
}
