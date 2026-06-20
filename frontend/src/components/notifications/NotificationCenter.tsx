"use client";

import { motion, AnimatePresence } from 'framer-motion';
import { Bell, Check, Trash2, Inbox, Settings } from 'lucide-react';
import { useTranslations, useLocale } from 'next-intl';
import { useState, useEffect, useRef } from 'react';

import { useSocket } from '@/context/SocketContext';
import { useRouter } from '@/i18n/navigation';
import { cn } from '@/lib/utils';
import api from '@/services/api';

interface Notification {
  id: string;
  message: string;
  read: boolean;
  type: string;
  createdAt: string;
  relatedArticleId?: string;
  link?: string;
}

export default function NotificationCenter() {
  const t = useTranslations('Header');
  const locale = useLocale();
  const isRtl = locale === 'ar';
  const router = useRouter();
  const { socket } = useSocket();

  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [showDropdown, setShowDropdown] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetchNotifications();
  }, []);

  useEffect(() => {
    if (socket) {
      socket.on('new_notification', (newNotif: Notification) => {
        setNotifications(prev => [newNotif, ...prev]);
        // Play subtle sound or show toast if needed
      });
      return () => {
        socket.off('new_notification');
      };
    }
  }, [socket]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setShowDropdown(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const fetchNotifications = async () => {
    try {
      const { data } = await api.get('/notifications');
      setNotifications(data);
    } catch (err) {
      console.error('Failed to fetch notifications', err);
    }
  };

  const markAsRead = async (id: string) => {
    try {
      await api.patch(`/notifications/${id}/read`);
      setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
    } catch (err) {
      console.error('Failed to mark as read', err);
    }
  };

  const markAllRead = async () => {
    try {
      await api.patch('/notifications/read-all');
      setNotifications(prev => prev.map(n => ({ ...n, read: true })));
    } catch (err) {
      console.error('Failed to mark all as read', err);
    }
  };

  const deleteNotification = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      await api.delete(`/notifications/${id}`);
      setNotifications(prev => prev.filter(n => n.id !== id));
    } catch (err) {
      console.error('Failed to delete notification', err);
    }
  };

  const unreadCount = notifications.filter(n => !n.read).length;

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        onClick={() => setShowDropdown(!showDropdown)}
        className={cn(
          "relative p-2.5 rounded-xl transition-all h-11 border border-transparent flex items-center justify-center",
          showDropdown ? "bg-primary/10 border-primary/20 text-primary" : "text-muted-foreground hover:bg-primary/5 hover:text-primary"
        )}
      >
        <Bell size={20} />
        {unreadCount > 0 && (
          <span className="absolute top-1.5 right-1.5 w-4 h-4 bg-red-600 text-white text-[8px] font-black rounded-full flex items-center justify-center ring-2 ring-card group-hover:scale-110 transition-transform">
            {unreadCount > 9 ? '+9' : unreadCount}
          </span>
        )}
      </button>

      <AnimatePresence>
        {showDropdown && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 10 }}
            className={cn(
              "absolute mt-3 w-96 glass shadow-2xl z-50 rounded-[2rem] border border-border/50 overflow-hidden flex flex-col",
              isRtl ? "left-0" : "right-0"
            )}
          >
            {/* Header */}
            <div className="p-6 border-b border-border/50 bg-muted/30 flex items-center justify-between">
              <div>
                <h3 className="font-black text-sm text-foreground">{t('notifications')}</h3>
                <p className="text-[10px] text-muted-foreground">{unreadCount} {t('unread')}</p>
              </div>
              <div className="flex items-center gap-2">
                {unreadCount > 0 && (
                  <button onClick={markAllRead} className="p-2 hover:bg-primary/10 text-primary rounded-lg transition-all" title={t('markAllRead')}>
                    <Check size={16} />
                  </button>
                )}
                <button 
                  onClick={() => { router.push('/dashboard/settings/notifications'); setShowDropdown(false); }}
                  className="p-2 hover:bg-muted text-muted-foreground rounded-lg transition-all"
                >
                  <Settings size={16} />
                </button>
              </div>
            </div>

            {/* Content */}
            <div className="max-h-[400px] overflow-y-auto scrollbar-hide py-2">
              {notifications.length === 0 ? (
                <div className="p-12 text-center flex flex-col items-center gap-4 opacity-50">
                  <Inbox size={40} strokeWidth={1} />
                  <p className="text-[11px] font-bold">{t('noNotifications')}</p>
                </div>
              ) : (
                notifications.map(notification => (
                  <div 
                    key={notification.id} 
                    onClick={() => {
                        if (!notification.read) markAsRead(notification.id);
                        if (notification.relatedArticleId) router.push(`/dashboard/articles/${notification.relatedArticleId}/edit`);
                      }}
                    className={cn(
                      "p-5 transition-all cursor-pointer flex gap-4 group border-b border-border/10 last:border-0",
                      !notification.read ? "bg-primary/[0.04] border-l-2 border-l-primary" : "hover:bg-muted/50"
                    )}
                  >
                    <div className={cn(
                      "w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 border transition-transform group-hover:scale-110",
                      !notification.read ? "bg-primary/20 border-primary/20 text-primary shadow-lg shadow-primary/10" : "bg-muted border-border text-muted-foreground"
                    )}>
                       {notification.type === 'article_status' ? <Check size={18} /> : <Bell size={18} />}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-[9px] font-black uppercase tracking-widest text-primary/70">
                          {t(`types.${notification.type}`)}
                        </span>
                      </div>
                      <p className={cn("text-xs leading-relaxed mb-1", !notification.read ? "font-black text-foreground" : "text-muted-foreground")}>
                        {notification.message}
                      </p>
                      <div className="flex items-center justify-between">
                         <span className="text-[10px] text-muted-foreground">
                            {new Date(notification.createdAt).toLocaleDateString(isRtl ? 'ar-EG' : 'en-US', { hour: '2-digit', minute: '2-digit' })}
                         </span>
                         <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                            <button 
                              onClick={(e) => deleteNotification(notification.id, e)}
                              className="p-1.5 hover:bg-red-500/10 text-red-500 rounded-lg transition-all"
                            >
                               <Trash2 size={12} />
                            </button>
                         </div>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Footer */}
            <button 
              className="p-4 text-center text-[10px] font-black uppercase tracking-widest text-primary hover:bg-primary/5 transition-all border-t border-border/50"
              onClick={() => { router.push('/dashboard/notifications'); setShowDropdown(false); }}
            >
              {t('viewAll')}
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
