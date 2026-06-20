"use client";

import { motion, AnimatePresence } from 'framer-motion';
import { LogOut, User as UserIcon, Settings, ChevronDown } from 'lucide-react';
import Image from 'next/image';
import { useLocale, useTranslations } from 'next-intl';
import { useState, useRef, useEffect } from 'react';

import { useAuth } from '@/context/AuthContext';
import { Link, useRouter } from '@/i18n/navigation';
import { cn } from '@/lib/utils';

export default function UserMenu() {
  const { user, logout } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const locale = useLocale();
  const t = useTranslations('Header');
  const router = useRouter();

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const handleLogout = async () => {
    await logout();
    router.push('/login');
  };

  return (
    <div 
      className="relative" 
      ref={dropdownRef}
      onMouseEnter={() => setIsOpen(true)}
      onMouseLeave={() => setIsOpen(false)}
    >
      <button 
        className="flex items-center gap-2 hover:bg-muted p-1 px-2 rounded-lg transition-all group h-10 border border-transparent hover:border-border"
      >
        <div className="w-8 h-8 rounded-full bg-indigo-500/20 flex items-center justify-center border border-indigo-500/30 overflow-hidden shadow-inner">
          {user?.avatar ? (
            <Image 
              src={user.avatar} 
              alt={user.fullName || 'User'} 
              width={32}
              height={32}
              className="w-full h-full object-cover"
            />
          ) : (
            <span className="text-sm font-bold text-indigo-400 uppercase">
              {user?.fullName ? user.fullName.charAt(0) : <UserIcon size={14} />}
            </span>
          )}
        </div>
        <ChevronDown size={14} className={cn("text-muted-foreground transition-transform duration-200", isOpen && "rotate-180")} />
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.95 }}
            className={cn(
              "absolute mt-4 w-64 bg-card border border-border rounded-2xl shadow-2xl z-50 overflow-hidden p-2 backdrop-blur-3xl",
              locale === 'ar' ? 'left-0' : 'right-0'
            )}
          >
            <div className="px-lg py-xl mb-2 bg-muted/30 rounded-xl border border-border/40">
              <p className="text-md font-bold text-foreground tracking-tight truncate">{user?.fullName || user?.email}</p>
              <p className="text-xs text-primary font-extrabold uppercase tracking-widest mt-1.5 opacity-80">{typeof user?.role === 'string' ? user.role : user?.role?.name}</p>
            </div>
            
            <div className="py-1 space-y-1">
              <Link 
                href="/dashboard/profile"
                className="flex items-center gap-3 w-full px-lg py-md text-md text-foreground/70 hover:text-primary hover:bg-primary/5 rounded-xl transition-all font-bold group/item"
                onClick={() => setIsOpen(false)}
              >
                <UserIcon size={16} className="group-hover/item:scale-110 transition-transform" />
                <span>{t('menu.profile')}</span>
              </Link>
              <Link 
                href="/dashboard/settings"
                className="flex items-center gap-3 w-full px-lg py-md text-md text-foreground/70 hover:text-primary hover:bg-primary/5 rounded-xl transition-all font-bold group/item"
                onClick={() => setIsOpen(false)}
              >
                <Settings size={16} className="group-hover/item:scale-110 transition-transform" />
                <span>{t('menu.settings')}</span>
              </Link>
            </div>

            <div className="pt-1 mt-1 border-t border-border/50">
              <button 
                onClick={handleLogout}
                className="flex items-center gap-3 w-full px-lg py-md text-md text-red-500 hover:bg-red-500/10 rounded-xl transition-all font-bold group/item"
              >
                <LogOut size={16} className="group-hover/item:translate-x-1 transition-transform" />
                <span>{t('menu.logout')}</span>
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
