"use client";

import { motion, AnimatePresence } from 'framer-motion';
import Cookies from 'js-cookie';
import { 
  FileText, 
  Settings, 
  Menu,
  ChevronLeft,
  Shield,
  Tag,
  Hash,
  Mail,
  Image as ImageIcon,
  History,
  BarChart3,
  Globe,
  ChevronDown,
  User,
  ListTodo,
  Megaphone,
  MessageSquare,
  CreditCard,
  FlaskConical,
  Search,
  LifeBuoy,
  Zap,
  ClipboardList,
  LucideIcon
} from 'lucide-react';
import { useTranslations, useLocale } from 'next-intl';
import React, { useState, useEffect, useMemo, useCallback, memo } from 'react';

import { useAuth } from '@/context/AuthContext';
import { useUI } from '@/context/UIContext';
import { usePathname, Link } from '@/i18n/navigation';
import { cn } from '@/lib/utils';
import api from '@/services/api';

import { BrandingLogo } from './BrandingLogo';

// --- Types ---

interface Site {
  id: string;
  name: string;
}

interface SidebarItemType {
  name: string;
  icon: LucideIcon;
  href: string;
  subItems?: SidebarItemType[];
}

// --- Sub-components ---

const SidebarLink = memo(({ 
  item, 
  isSidebarCollapsed, 
  isActive, 
  isExpanded, 
  onToggle, 
  pathname
}: { 
  item: SidebarItemType; 
  isSidebarCollapsed: boolean; 
  isActive: boolean; 
  isExpanded: boolean; 
  onToggle: (name: string) => void;
  pathname: string;
}) => {
  const hasSubItems = item.subItems && item.subItems.length > 0;

  if (hasSubItems) {
    return (
      <div className="space-y-1">
        <button
          onClick={() => onToggle(item.name)}
          aria-expanded={isExpanded}
          aria-controls={`sub-menu-${item.name}`}
          className={cn(
            "w-full flex items-center justify-between px-4 py-3 transition-colors duration-200 group text-[14px]",
            isActive 
              ? "bg-primary/10 text-primary font-semibold rounded-lg" 
              : "text-muted-foreground hover:bg-muted rounded-lg"
          )}
        >
          <div className="flex items-center gap-4">
            <item.icon 
              size={22} 
              suppressHydrationWarning
              className={cn(
                "min-w-[22px]",
                isActive ? "text-primary" : "text-muted-foreground group-hover:text-foreground"
              )} 
            />
            {!isSidebarCollapsed && (
              <motion.span
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="whitespace-nowrap font-medium"
              >
                {item.name}
              </motion.span>
            )}
          </div>
          {!isSidebarCollapsed && (
            <ChevronDown size={14} className={cn("transition-transform duration-200 text-muted-foreground", isExpanded && "rotate-180")} />
          )}
        </button>

        <AnimatePresence>
          {!isSidebarCollapsed && isExpanded && (
            <motion.div
              id={`sub-menu-${item.name}`}
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="overflow-hidden space-y-1 ms-6 border-s border-border/50 ps-4"
              role="group"
            >
              {item.subItems?.map((subItem) => {
                const isSubActive = pathname === subItem.href;
                return (
                  <Link
                    key={subItem.href}
                    href={subItem.href}
                    aria-current={isSubActive ? "page" : undefined}
                    className={cn(
                      "flex items-center gap-3 px-3 py-2 text-[13px] transition-colors rounded-lg group/sub",
                      isSubActive 
                        ? "bg-primary/5 text-primary font-bold" 
                        : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
                    )}
                  >
                    <subItem.icon size={18} className={cn(isSubActive ? "text-primary" : "text-muted-foreground group-hover/sub:text-primary transition-colors")} />
                    <span>{subItem.name}</span>
                  </Link>
                );
              })}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    );
  }

  return (
    <Link
      href={item.href}
      aria-current={isActive ? "page" : undefined}
      className={cn(
        "flex items-center gap-4 px-4 py-3 transition-colors duration-200 group text-[14px]",
        isActive 
          ? "bg-primary/10 text-primary font-semibold rounded-lg" 
          : "text-muted-foreground hover:bg-muted rounded-lg"
      )}
    >
      <item.icon 
        size={22} 
        suppressHydrationWarning
        className={cn(
          "min-w-[22px]",
          isActive ? "text-primary" : "text-muted-foreground group-hover:text-foreground"
        )} 
      />
      <AnimatePresence mode="wait">
        {!isSidebarCollapsed && (
          <motion.span
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="whitespace-nowrap font-medium"
          >
            {item.name}
          </motion.span>
        )}
      </AnimatePresence>
    </Link>
  );
});

SidebarLink.displayName = 'SidebarLink';

// --- Main Sidebar Component ---

const Sidebar = () => {
  const { user } = useAuth();
  const { isSidebarCollapsed, setSidebarCollapsed } = useUI();
  const pathname = usePathname();
  const t = useTranslations('Sidebar');
  const locale = useLocale();

  const [sites, setSites] = useState<Site[]>([]);
  const [activeSite, setActiveSite] = useState<Site | null>(null);
  const [showSiteSelector, setShowSiteSelector] = useState(false);
  const [expandedItems, setExpandedItems] = useState<string[]>([]);

  useEffect(() => {
    if (user) {
      api.get('/sites').then(res => {
        setSites(res.data);
        const storedSiteId = Cookies.get('active_site_id');
        if (storedSiteId) {
          const site = res.data.find((s: Site) => s.id === storedSiteId);
          if (site) setActiveSite(site);
          else {
            setActiveSite(res.data[0]);
            Cookies.set('active_site_id', res.data[0]?.id || '');
          }
        } else if (res.data.length > 0) {
          setActiveSite(res.data[0]);
          Cookies.set('active_site_id', res.data[0].id);
        }
      }).catch(err => console.error('Failed to fetch sites', err));
    }
  }, [user]);

  const handleSiteChange = useCallback((site: Site) => {
    setActiveSite(site);
    Cookies.set('active_site_id', site.id);
    setShowSiteSelector(false);
    window.location.reload(); 
  }, []);

  const toggleExpand = useCallback((name: string) => {
    setExpandedItems(prev => 
      prev.includes(name) ? prev.filter(i => i !== name) : [...prev, name]
    );
  }, []);

  const sidebarItems = useMemo((): SidebarItemType[] => {
    const role = user?.role;
    const roleName = (typeof role === 'string' ? role : role?.name)?.toUpperCase() || '';

    const filteredItems: SidebarItemType[] = [];

    // Content Group
    const contentSubItems = [];
    contentSubItems.push({ name: t('articles'), icon: FileText, href: '/dashboard/articles' });
    if (['ADMIN', 'EDITOR'].includes(roleName)) {
      contentSubItems.push({ name: t('authors'), icon: User, href: '/dashboard/authors' });
      contentSubItems.push({ name: t('categories'), icon: Tag, href: '/dashboard/categories' });
      contentSubItems.push({ name: t('tags'), icon: Hash, href: '/dashboard/tags' });
    }
    contentSubItems.push({ name: t('media'), icon: ImageIcon, href: '/dashboard/media' });

    filteredItems.push({
      name: t('contentGroup'),
      icon: FileText,
      href: '#content',
      subItems: contentSubItems
    });

    // Publishing Group
    const publishingSubItems = [];
    if (['ADMIN', 'EDITOR'].includes(roleName)) {
      publishingSubItems.push({ name: t('newsletters'), icon: Mail, href: '/dashboard/newsletters' });
      publishingSubItems.push({ name: t('forms'), icon: ClipboardList, href: '/dashboard/forms' });
    }
    publishingSubItems.push({ name: t('comments'), icon: MessageSquare, href: '/dashboard/comments' });
    publishingSubItems.push({ name: t('tasks'), icon: ListTodo, href: '/dashboard/tasks' });
    if (['ADMIN', 'EDITOR'].includes(roleName)) {
      publishingSubItems.push({ name: t('analytics'), icon: BarChart3, href: '/dashboard/analytics' });
    }

    filteredItems.push({
      name: t('publishingGroup'),
      icon: Mail,
      href: '#publishing',
      subItems: publishingSubItems
    });

    // Commerce Group (Admin Only)
    if (roleName === 'ADMIN') {
      filteredItems.push({
        name: t('commerceGroup'),
        icon: CreditCard,
        href: '#commerce',
        subItems: [
          { name: t('subscriptions'), icon: CreditCard, href: '/dashboard/billing' },
          { name: t('ads'), icon: Megaphone, href: '/dashboard/ads' },
        ]
      });
    }

    // Tools Group
    const toolsSubItems = [];
    toolsSubItems.push({ name: t('aiLab'), icon: FlaskConical, href: '/dashboard/ai-lab' });
    if (['ADMIN', 'EDITOR'].includes(roleName)) {
      toolsSubItems.push({ name: t('seo'), icon: Search, href: '/dashboard/seo' });
    }
    filteredItems.push({
      name: t('toolsGroup'),
      icon: FlaskConical,
      href: '#tools',
      subItems: toolsSubItems
    });

    // System Group
    const systemSubItems = [
      { name: t('profile'), icon: User, href: '/dashboard/settings/profile' },
    ];

    if (roleName === 'ADMIN') {
      systemSubItems.push(
        { name: t('siteSettings'), icon: Globe, href: '/dashboard/settings/site' },
        { name: t('users'), icon: User, href: '/dashboard/users' },
        { name: t('rolesManagement'), icon: Shield, href: '/dashboard/roles' },
        { name: t('sites'), icon: Globe, href: '/dashboard/sites' },
        { name: t('apiSettings'), icon: Zap, href: '/dashboard/api-settings' },
        { name: t('auditLogs'), icon: History, href: '/dashboard/audit-logs' }
      );
    } else if (roleName === 'EDITOR') {
      systemSubItems.push(
        { name: t('siteSettings'), icon: Globe, href: '/dashboard/settings/site' },
        { name: t('users'), icon: User, href: '/dashboard/users' }
      );
    }

    filteredItems.push({ 
      name: t('systemGroup'), 
      icon: Settings, 
      href: '#system',
      subItems: systemSubItems
    });

    filteredItems.push({ name: t('support'), icon: LifeBuoy, href: '/dashboard/support' });

    return filteredItems;
  }, [t, user?.role]);

  const role = user?.role;
  const roleName = typeof role === 'string' ? role : role?.name;

  return (
    <AnimatePresence>
      {!isSidebarCollapsed && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSidebarCollapsed(true)}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40 lg:hidden"
            aria-hidden="true"
          />
          
          <motion.aside
            initial={{ x: locale === 'ar' ? 280 : -280 }}
            animate={{ x: 0 }}
            exit={{ x: locale === 'ar' ? 280 : -280 }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className={cn(
              "fixed inset-y-0 start-0 w-[280px] bg-card z-50 flex flex-col transition-all duration-300",
              "border-e border-border shadow-2xl lg:hidden"
            )}
            role="navigation"
            aria-label="Main Navigation"
          >
            <div className="p-4 flex items-center justify-between">
              <AnimatePresence mode="wait">
                {!isSidebarCollapsed && (
                  <motion.div
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -10 }}
                    className="flex items-center gap-3 overflow-hidden"
                  >
                    <BrandingLogo />
                  </motion.div>
                )}
              </AnimatePresence>
              <button
                onClick={() => setSidebarCollapsed(!isSidebarCollapsed)}
                className="p-2 hover:bg-white/5 rounded-lg transition-colors"
                aria-label={isSidebarCollapsed ? "Expand Sidebar" : "Collapse Sidebar"}
              >
                {isSidebarCollapsed ? <Menu size={20} /> : <ChevronLeft size={20} className={locale === 'en' ? 'rotate-180' : ''} />}
              </button>
            </div>

            {/* Site Selector */}
            {!isSidebarCollapsed && sites.length > 0 && (
              <div className="px-4 mb-4 relative">
                <button
                  onClick={() => setShowSiteSelector(!showSiteSelector)}
                  aria-expanded={showSiteSelector}
                  aria-haspopup="listbox"
                  className="w-full flex items-center justify-between px-4 py-2.5 bg-muted/50 hover:bg-muted border border-border/50 rounded-xl transition-all group"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <div className="w-5 h-5 rounded bg-primary/20 flex items-center justify-center text-primary">
                      <Globe size={12} />
                    </div>
                    <span className="text-xs font-bold truncate text-foreground">
                      {activeSite?.name || t('selectSite')}
                    </span>
                  </div>
                  <ChevronDown size={14} className={cn("text-muted-foreground transition-transform", showSiteSelector && "rotate-180")} />
                </button>
                
                <AnimatePresence>
                  {showSiteSelector && (
                    <motion.div
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      className="absolute left-4 right-4 mt-2 bg-card border border-border rounded-xl shadow-xl z-50 overflow-hidden divide-y divide-border"
                      role="listbox"
                    >
                      {sites.map(site => (
                        <button
                          key={site.id}
                          onClick={() => handleSiteChange(site)}
                          role="option"
                          aria-selected={activeSite?.id === site.id}
                          className={cn(
                            "w-full px-4 py-2.5 text-xs text-start hover:bg-muted transition-colors flex items-center justify-between",
                            activeSite?.id === site.id && "bg-primary/5 text-primary font-bold"
                          )}
                        >
                          <span>{site.name}</span>
                          {activeSite?.id === site.id && <Zap size={10} />}
                        </button>
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            )}

            <nav className="flex-1 px-4 space-y-2 mt-4 overflow-y-auto overflow-x-hidden pb-4 custom-scrollbar">
              {sidebarItems.map((item) => {
                const isExpanded = expandedItems.includes(item.name) || item.subItems?.some(si => pathname === si.href);
                const isActive = pathname === item.href || item.subItems?.some(si => pathname === si.href);

                return (
                  <SidebarLink 
                    key={item.name}
                    item={item}
                    isSidebarCollapsed={isSidebarCollapsed}
                    isActive={isActive as boolean}
                    isExpanded={isExpanded as boolean}
                    onToggle={toggleExpand}
                    pathname={pathname}
                  />
                );
              })}
            </nav>

            <div className="p-4 border-t border-border">
              <div className={cn(
                "flex items-center gap-3 p-3 rounded-xl bg-muted border border-border/50 shadow-sm",
                isSidebarCollapsed && "justify-center"
              )}>
                <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-primary to-blue-600 flex-shrink-0 shadow-inner" aria-hidden="true" />
                {!isSidebarCollapsed && (
                  <div className="flex flex-col min-w-0">
                    <span className="text-[13px] font-bold truncate text-foreground">
                      {user ? (user.fullName || user.email) : '...'}
                    </span>
                    <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest truncate">
                      {roleName === 'ADMIN' ? t('roles.admin') : roleName === 'EDITOR' ? t('roles.editor') : t('roles.user')}
                    </span>
                  </div>
                )}
              </div>
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
};

export default memo(Sidebar);
