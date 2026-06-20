"use client";

import { motion } from 'framer-motion';
import { LayoutDashboard, FileText, PlusCircle, Tag, Settings } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useLocale } from 'next-intl';
import React from 'react';

import { cn } from '@/lib/utils';

const MOBILE_LINKS = [
  { id: 'dashboard', href: '/dashboard', icon: LayoutDashboard, labelAr: 'الرئيسية', labelEn: 'Home' },
  { id: 'articles', href: '/dashboard/articles', icon: FileText, labelAr: 'المقالات', labelEn: 'Articles' },
  { id: 'create', href: '/dashboard/articles/new', icon: PlusCircle, labelAr: 'جديد', labelEn: 'New', isAction: true },
  { id: 'categories', href: '/dashboard/categories', icon: Tag, labelAr: 'التصنيفات', labelEn: 'Categories' },
  { id: 'settings', href: '/dashboard/settings', icon: Settings, labelAr: 'الإعدادات', labelEn: 'Settings' },
];

export default function MobileNav() {
  const pathname = usePathname();
  const locale = useLocale();
  const isRtl = locale === 'ar';

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 md:hidden pb-safe">
      {/* Background with Blur */}
      <div className="absolute inset-0 glass-top shadow-[0_-8px_30px_rgb(0,0,0,0.12)]"></div>
      
      <div className="relative flex items-center justify-around px-2 py-3">
        {MOBILE_LINKS.map((link) => {
          const fullHref = `/${locale}${link.href}`;
          const isActive = pathname === fullHref || (link.href !== '/dashboard' && pathname.startsWith(fullHref));
          const Icon = link.icon;

          if (link.isAction) {
            return (
              <Link
                key={link.id}
                href={fullHref}
                className="relative -top-6 flex flex-col items-center group"
                aria-label={isRtl ? link.labelAr : link.labelEn}
              >
                <div className="w-14 h-14 bg-primary text-primary-foreground rounded-full flex items-center justify-center shadow-lg shadow-primary/30 group-hover:scale-110 transition-transform duration-300 ring-4 ring-background">
                  <PlusCircle size={32} />
                </div>
                <span className="mt-7 text-[10px] font-bold text-primary">
                  {isRtl ? link.labelAr : link.labelEn}
                </span>
              </Link>
            );
          }

          return (
            <Link
              key={link.id}
              href={fullHref}
              className={cn(
                "flex flex-col items-center min-w-[64px] transition-colors duration-300 relative",
                isActive ? "text-primary" : "text-muted-foreground hover:text-foreground"
              )}
              aria-label={isRtl ? link.labelAr : link.labelEn}
            >
              <div className="relative">
                <Icon size={22} className={cn("transition-transform duration-300", isActive && "scale-110")} />
                {isActive && (
                  <motion.div
                    layoutId="mobile-nav-active"
                    className="absolute -bottom-1.5 left-1/2 -translate-x-1/2 w-1.5 h-1.5 bg-primary rounded-full"
                    transition={{ type: "spring", stiffness: 380, damping: 30 }}
                  />
                )}
              </div>
              <span className="mt-1 text-[10px] font-bold uppercase tracking-tight">
                {isRtl ? link.labelAr : link.labelEn}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
