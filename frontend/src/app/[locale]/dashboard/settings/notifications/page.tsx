"use client";

import { motion } from 'framer-motion';
import { Bell, Shield, MessageSquare, AlertTriangle, Save, Loader2, CheckCircle2 } from 'lucide-react';
import { useTranslations, useLocale } from 'next-intl';
import { useState, useEffect } from 'react';

import { useAuth } from '@/context/AuthContext';
import { cn } from '@/lib/utils';
import api from '@/services/api';

export default function NotificationPreferencesPage() {
  const t = useTranslations('Settings');
  const locale = useLocale();
  const isRtl = locale === 'ar';
  const { user, setUser } = useAuth();

  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [prefs, setPrefs] = useState({
    enabled: true,
    articleStatus: true,
    articleComment: true,
    mentions: true,
    systemAlerts: true
  });

  useEffect(() => {
    if (user?.settings?.preferences?.notifications) {
      setPrefs(user.settings.preferences.notifications as any);
    }
  }, [user]);

  const handleSave = async () => {
    setLoading(true);
    try {
      const newSettings = {
        ...user?.settings,
        preferences: {
          ...user?.settings?.preferences,
          notifications: prefs
        }
      };
      await api.patch('/users/me/settings', { settings: newSettings });
      setUser({ ...user!, settings: newSettings });
      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
    } catch (err) {
      console.error('Failed to save preferences', err);
    } finally {
      setLoading(false);
    }
  };

  const toggle = (key: keyof typeof prefs) => {
    setPrefs(prev => ({ ...prev, [key]: !prev[key] }));
  };

  const preferenceItems = [
    { key: 'articleStatus', label: isRtl ? 'حالة المقالات' : 'Article Status Changes', icon: Shield, desc: isRtl ? 'تنبيهات عند تغيير حالة مقالاتك (مقبول، مراجعة، منشور)' : 'Alerts when your article status changes (Approved, In Review, Published)' },
    { key: 'articleComment', label: isRtl ? 'التعليقات الداخلية' : 'Editorial Comments', icon: MessageSquare, desc: isRtl ? 'تنبيهات عند إضافة تعليق تحريري داخلي على مقالاتك' : 'Alerts when someone adds an internal editorial comment to your articles' },
    { key: 'mentions', label: isRtl ? 'الإشارات' : 'Mentions', icon: Bell, desc: isRtl ? 'تنبيهات عندما يقوم شخص ما بالإشارة إليك @name' : 'Alerts when someone mentions you using @yourname' },
    { key: 'systemAlerts', label: isRtl ? 'تنبيهات النظام' : 'System Alerts', icon: AlertTriangle, desc: isRtl ? 'تحديثات النظام الهامة وصيانة المنصة' : 'Important system updates and platform maintenance' },
  ];

  return (
    <div className="max-w-4xl mx-auto py-10 px-6">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="space-y-8"
      >
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-black tracking-tight">{isRtl ? 'تفضيلات التنبيهات' : 'Notification Preferences'}</h1>
            <p className="text-muted-foreground mt-2">{isRtl ? 'تحكم في كيفية وموعد تلقي التنبيهات في NexPress' : 'Control how and when you receive alerts across NexPress'}</p>
          </div>
          <button
            onClick={handleSave}
            disabled={loading}
            className={cn(
               "flex items-center gap-2 px-6 py-3 rounded-2xl font-black transition-all shadow-xl",
               success ? "bg-green-500 text-white" : "bg-primary text-primary-foreground hover:bg-primary/90"
            )}
          >
            {loading ? <Loader2 size={20} className="animate-spin" /> : success ? <CheckCircle2 size={20} /> : <Save size={20} />}
            <span>{success ? (isRtl ? 'تم الحفظ' : 'Saved') : (isRtl ? 'حفظ التغييرات' : 'Save Changes')}</span>
          </button>
        </div>

        <div className="bg-card border border-border rounded-[2.5rem] overflow-hidden shadow-2xl glass-card">
          <div className="p-8 border-b border-border bg-muted/30 flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-2xl bg-primary/10 flex items-center justify-center text-primary shadow-inner">
                <Bell size={24} />
              </div>
              <div>
                <h2 className="font-black text-lg">{isRtl ? 'التنبيهات العامة' : 'Master Notifications'}</h2>
                <p className="text-xs text-muted-foreground">{isRtl ? 'تشغيل أو إيقاف كافة التنبيهات' : 'Enable or disable all notification channels'}</p>
              </div>
            </div>
            <button 
              onClick={() => toggle('enabled')}
              className={cn(
                "relative inline-flex h-8 w-14 items-center rounded-full transition-all duration-300",
                prefs.enabled ? "bg-primary" : "bg-muted shadow-inner"
              )}
            >
              <span className={cn(
                "inline-block h-6 w-6 transform rounded-full bg-white transition-all shadow-lg",
                prefs.enabled ? (isRtl ? "-translate-x-1" : "translate-x-7") : (isRtl ? "-translate-x-7" : "translate-x-1")
              )} />
            </button>
          </div>

          <div className={cn("p-8 grid gap-6", !prefs.enabled && "opacity-40 pointer-events-none grayscale transition-all")}>
            {preferenceItems.map((item) => (
              <div key={item.key} className="flex items-center justify-between p-6 rounded-3xl bg-muted/20 border border-border/50 hover:border-primary/20 transition-all group">
                <div className="flex items-center gap-5">
                  <div className="w-10 h-10 rounded-xl bg-card border border-border flex items-center justify-center text-muted-foreground group-hover:text-primary transition-colors">
                    <item.icon size={20} />
                  </div>
                  <div>
                    <h3 className="font-bold text-sm">{item.label}</h3>
                    <p className="text-[11px] text-muted-foreground mt-1 max-w-md">{item.desc}</p>
                  </div>
                </div>
                <button 
                  onClick={() => toggle(item.key as any)}
                  className={cn(
                    "relative inline-flex h-6 w-11 items-center rounded-full transition-all",
                    prefs[item.key as keyof typeof prefs] ? "bg-primary/80" : "bg-muted shadow-inner border border-border"
                  )}
                >
                  <span className={cn(
                    "inline-block h-4 w-4 transform rounded-full bg-white shadow-md transition-all",
                    prefs[item.key as keyof typeof prefs] ? (isRtl ? "-translate-x-1" : "translate-x-6") : (isRtl ? "-translate-x-6" : "translate-x-1")
                  )} />
                </button>
              </div>
            ))}
          </div>
        </div>
      </motion.div>
    </div>
  );
}
