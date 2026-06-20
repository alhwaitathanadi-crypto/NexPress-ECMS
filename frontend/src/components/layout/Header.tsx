"use client";

import { 
  Languages, 
  LayoutDashboard, 
  FileText, 
  Tag, 
  Hash, 
  Image as ImageIcon, 
  Mail, 
  ClipboardList, 
  BarChart3, 
  Settings, 
  User, 
  Shield, 
  Globe, 
  Zap, 
  History, 
  ChevronDown, 
  ChevronRight, 
  Plus, 
  Menu,
  Megaphone,
  ListTodo,
  MessageSquare,
  CreditCard,
  FlaskConical,
  Search,
  LifeBuoy,
  LucideIcon
} from 'lucide-react';
import { useTranslations, useLocale } from 'next-intl';
import React, { useEffect, useMemo, memo } from 'react';

import UniversalSearch from '@/components/dashboard/UniversalSearch';
import NotificationCenter from '@/components/notifications/NotificationCenter';
import { useAuth } from '@/context/AuthContext';
import { useUI } from '@/context/UIContext';
import { usePathname, useRouter, Link } from '@/i18n/navigation';
import { cn } from '@/lib/utils';

import { BrandingLogo } from './BrandingLogo';
import ThemeToggle from './ThemeToggle';
import UserMenu from './UserMenu';

// --- Types ---

interface NavItem {
  name: string;
  icon: LucideIcon;
  href: string;
}

interface NavGroup {
  id: string;
  name: string;
  icon: LucideIcon;
  items: NavItem[];
}

// --- Sub-components ---

const NavDropdown = memo(({ group, pathname }: { group: NavGroup; pathname: string }) => {
  const isActive = group.items.some(item => pathname === item.href);
  
  return (
    <div className="relative group/nav">
      <button 
        className={cn(
          "flex items-center gap-2.5 px-4 py-2 rounded-2xl text-base font-bold transition-all",
          isActive 
            ? "bg-primary/10 text-primary shadow-sm" 
            : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
        )}
        aria-expanded="false"
        aria-haspopup="true"
      >
        <ChevronDown size={14} className="group-hover/nav:rotate-180 transition-transform opacity-50" aria-hidden="true" />
        <span>{group.name}</span>
        <group.icon size={20} className={isActive ? "text-primary" : "opacity-70"} aria-hidden="true" />
      </button>
      
      <div className="absolute top-full start-0 pt-2 opacity-0 translate-y-2 pointer-events-none group-hover/nav:opacity-100 group-hover/nav:translate-y-0 group-hover/nav:pointer-events-auto transition-all z-50">
        <div className="w-64 glass shadow-2xl p-2 rounded-2xl overflow-hidden" role="menu">
          {group.items.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              role="menuitem"
              className={cn(
                "flex items-center gap-3 px-4 py-3 rounded-xl text-base font-bold transition-all",
                pathname === item.href 
                  ? "bg-primary text-white shadow-lg shadow-primary/20" 
                  : "text-muted-foreground hover:text-foreground hover:bg-muted"
              )}
            >
              <item.icon 
                size={18} 
                suppressHydrationWarning
                className={pathname === item.href ? "text-white" : "text-muted-foreground"} 
                aria-hidden="true" 
              />
              <span>{item.name}</span>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
});

NavDropdown.displayName = 'NavDropdown';

// --- Main Header Component ---

const Header = () => {
  const { user } = useAuth();
  const locale = useLocale();
  const router = useRouter();
  const pathname = usePathname();
  const t = useTranslations('Header');
  const { toggleSidebar } = useUI();
  
  const navItems = useMemo(() => {
    const role = user?.role;
    const roleName = typeof role === 'string' ? role : role?.name;
    const isAdmin = roleName === 'ADMIN';

    const groups: NavGroup[] = [
      {
        id: 'content',
        name: t('nav.groups.content'),
        icon: FileText,
        items: [
          { name: t('nav.articles'), icon: FileText, href: '/dashboard/articles' },
          { name: t('nav.authors'), icon: User, href: '/dashboard/authors' },
          { name: t('nav.categories'), icon: Tag, href: '/dashboard/categories' },
          { name: t('nav.tags'), icon: Hash, href: '/dashboard/tags' },
          { name: t('nav.media'), icon: ImageIcon, href: '/dashboard/media' },
        ]
      },
      {
        id: 'publishing',
        name: t('nav.groups.publishing'),
        icon: Mail,
        items: [
          { name: t('nav.newsletters'), icon: Mail, href: '/dashboard/newsletters' },
          { name: t('nav.forms'), icon: ClipboardList, href: '/dashboard/forms' },
          { name: t('nav.comments'), icon: MessageSquare, href: '/dashboard/comments' },
          { name: t('nav.tasks'), icon: ListTodo, href: '/dashboard/tasks' },
          { name: t('nav.analytics'), icon: BarChart3, href: '/dashboard/analytics' },
        ]
      },
      {
        id: 'commerce',
        name: t('nav.groups.commerce'),
        icon: CreditCard,
        items: [
          { name: t('nav.subscriptions'), icon: CreditCard, href: '/dashboard/billing' },
          { name: t('nav.ads'), icon: Megaphone, href: '/dashboard/ads' },
        ]
      },
      {
        id: 'tools',
        name: t('nav.groups.tools'),
        icon: FlaskConical,
        items: [
          { name: t('nav.aiLab'), icon: FlaskConical, href: '/dashboard/ai-lab' },
          { name: t('nav.seo'), icon: Search, href: '/dashboard/seo' },
        ]
      },
      {
        id: 'system',
        name: t('nav.groups.system'),
        icon: Settings,
        items: [
          { name: t('nav.settings'), icon: Settings, href: '/dashboard/settings' },
        ]
      }
    ];

    if (isAdmin) {
      const systemGroup = groups.find(g => g.id === 'system');
      if (systemGroup) {
        systemGroup.items.push(
          { name: t('nav.users'), icon: User, href: '/dashboard/users' },
          { name: t('nav.roles'), icon: Shield, href: '/dashboard/roles' },
          { name: t('nav.sites'), icon: Globe, href: '/dashboard/sites' },
          { name: t('nav.api'), icon: Zap, href: '/dashboard/api-settings' },
          { name: t('nav.audit'), icon: History, href: '/dashboard/audit-logs' }
        );
      }
    }

    return groups;
  }, [t, user?.role]);

  // Settings logic...


  const activeInfo = (() => {
    if (pathname === '/dashboard') return { title: t('nav.dashboard'), icon: LayoutDashboard };
    if (pathname.includes('/articles/')) return { title: t('nav.articles'), icon: FileText };
    if (pathname.includes('/users/')) return { title: t('nav.users'), icon: User };
    if (pathname.includes('/authors/')) return { title: t('nav.authors'), icon: User };
    if (pathname.includes('/media/')) return { title: t('nav.media'), icon: ImageIcon };

    for (const group of navItems) {
      for (const item of group.items) {
        if (pathname === item.href || (pathname.startsWith(item.href) && item.href !== '/dashboard')) {
          return { title: item.name, icon: item.icon };
        }
      }
    }
    return { title: t('nav.dashboard'), icon: LayoutDashboard };
  })();

  // Universal Keyboard Shortcuts (Handled in DashboardLayout for Cmd+K)

  // Local escape handler
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
          // Global escape handling if needed
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  return (
    <header className="flex flex-col sticky top-0 z-50 w-full glass-bottom shadow-lg" role="banner">
      {/* Top Row */}
      <div className="h-[70px] px-6 xl:px-12 flex items-center justify-between gap-8 border-b border-border/50">
        <div className="flex items-center gap-10">
          <Link href="/dashboard" className="flex items-center gap-3 group shrink-0" aria-label="NexPress Home">
            <BrandingLogo />
          </Link>

          <Link 
            href="/dashboard/hub"
            className={cn(
              "flex items-center gap-2.5 px-4 py-2 rounded-2xl text-base font-bold transition-all",
              pathname === '/dashboard/hub' 
                ? "bg-primary/10 text-primary shadow-sm" 
                : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
            )}
          >
            <LayoutDashboard size={20} className={pathname === '/dashboard/hub' ? "text-primary" : "opacity-70"} />
            <span className="hidden sm:inline">{t('nav.hub')}</span>
          </Link>

          <nav className="hidden lg:flex items-center gap-2" aria-label="Global Navigation">
            {/* Removed Dashboard Link */}

            {/* Removed Ads Link */}

            {/* Support Main Item */}
            <Link
              href="/dashboard/support"
              className={cn(
                "flex items-center gap-2.5 px-4 py-2 rounded-2xl text-base font-bold transition-all",
                pathname === '/dashboard/support' 
                  ? "bg-primary text-white shadow-lg shadow-primary/20" 
                  : "text-muted-foreground hover:text-foreground hover:bg-muted"
              )}
            >
              <LifeBuoy size={18} />
              <span>{t('nav.support')}</span>
            </Link>

            {/* Logical Groups Dropdowns */}
            {navItems.map((group) => (
              <NavDropdown 
                key={group.id} 
                group={group} 
                pathname={pathname} 
              />
            ))}
          </nav>
        </div>

        <div className="flex items-center gap-4">
          <div className="flex items-center gap-3 pe-4 border-e border-border/50 hidden md:flex">
             <button
                onClick={() => router.replace(pathname, { locale: locale === 'ar' ? 'en' : 'ar' })}
                className="flex items-center gap-2.5 px-3.5 py-2 hover:bg-primary/5 rounded-2xl text-primary border border-transparent hover:border-primary/20 transition-all font-black text-sm group"
                aria-label={t('switchLanguage')}
              >
                <span>{locale === 'ar' ? 'EN' : 'AR'}</span>
                <Languages size={18} className="group-hover:rotate-12 transition-transform" aria-hidden="true" />
              </button>
            <div className="w-px h-8 bg-border/50 mx-1" aria-hidden="true" />
            <ThemeToggle />
          </div>

          <div className="flex items-center gap-3">
            <NotificationCenter />

            {user && (
              <div className="ps-2 flex items-center gap-3 md:bg-muted/50 md:ps-4 md:pe-2 md:py-1.5 md:rounded-2xl md:border md:border-border/50">
                <div className="hidden xl:flex flex-col items-end">
                  <span className="text-sm font-bold text-foreground truncate max-w-[120px]">
                    {user.fullName || user.email}
                  </span>
                  <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest leading-none mt-0.5">
                    {user.role && typeof user.role !== 'string' ? user.role.name : (typeof user.role === 'string' ? user.role : '')}
                  </span>
                </div>
                <UserMenu />
              </div>
            )}

            <button 
              onClick={toggleSidebar}
              className="lg:hidden p-2.5 hover:bg-primary/5 rounded-xl text-muted-foreground hover:text-primary transition-all"
              aria-label="Toggle Sidebar"
            >
              <Menu size={24} aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>

      {/* Bottom Row */}
      <div className="h-[70px] px-6 xl:px-12 flex items-center justify-between gap-12 xl:gap-20 bg-muted/20 border-t border-border/40">
        <div className="flex items-center gap-4 text-xl font-black text-muted-foreground shrink-0 hidden md:flex min-w-[200px]">
          <activeInfo.icon 
            size={20} 
            suppressHydrationWarning
            className="text-primary" 
            aria-hidden="true" 
          />
          <ChevronRight size={14} className={cn("opacity-40", locale === 'ar' && "rotate-180")} aria-hidden="true" />
          <span className="text-foreground whitespace-nowrap">{activeInfo.title}</span>
        </div>

        <div className="flex-1 max-w-5xl mx-auto">
          <UniversalSearch />
        </div>

        <div className="shrink-0 flex items-center gap-3">
          <Link 
            href="/dashboard/articles/new" 
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 bg-primary hover:bg-primary/90 text-white px-5 py-2.5 rounded-xl shadow-lg shadow-primary/20 transition-all active:scale-95 font-bold text-sm group"
          >
            <Plus size={18} strokeWidth={3} aria-hidden="true" />
            <span className="hidden xl:inline">{t('nav.newArticle')}</span>
          </Link>
        </div>
      </div>
    </header>
  );
};

export default memo(Header);
