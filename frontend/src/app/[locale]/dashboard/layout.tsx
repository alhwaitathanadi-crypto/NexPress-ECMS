"use client";

import { usePathname } from 'next/navigation';

import Header from '@/components/layout/Header';
import MobileNav from '@/components/layout/MobileNav';
import Sidebar from '@/components/layout/Sidebar';
import { SocketProvider } from '@/context/SocketContext';
import { useUI } from '@/context/UIContext';
import { useKeyboardShortcuts } from '@/hooks/useKeyboardShortcuts';
import CommandPalette from '@/components/search/CommandPalette';

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const { isSearchOpen, setSearchOpen, toggleSearch } = useUI();

  useKeyboardShortcuts({
    onSearch: () => {
      toggleSearch();
    }
  });
  
  // Define routes that should have a focused, full-screen view (no sidebar/header)
  const isFocusedView = 
    pathname?.includes('/dashboard/articles/new') || 
    (pathname?.includes('/dashboard/articles/') && pathname?.includes('/edit'));

  if (isFocusedView) {
    return (
      <SocketProvider>
        <div className="min-h-screen bg-background text-foreground selection:bg-primary/30 flex flex-col">
          <main className="flex-1 overflow-y-auto px-12 py-8">
            {children}
          </main>
        </div>
      </SocketProvider>
    );
  }

  return (
    <SocketProvider>
      <div className="flex min-h-screen bg-background text-foreground selection:bg-primary/30 pb-20 md:pb-0">
        <Sidebar />
        <div className="flex-1 flex flex-col min-w-0">
          <Header />
          <main className="flex-1 px-4 md:px-3xl py-6 md:py-xl overflow-y-auto">
            {children}
          </main>
        </div>
        <MobileNav />
        <CommandPalette 
          isOpen={isSearchOpen} 
          onClose={() => setSearchOpen(false)} 
        />
      </div>
    </SocketProvider>
  );
}
