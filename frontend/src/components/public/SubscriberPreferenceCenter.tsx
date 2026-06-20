'use client';

import { 
  Bell, 
  Mail, 
  MessageCircle, 
  CheckCircle2, 
  Clock, 
  Globe, 
  LayoutList 
} from 'lucide-react';
import { useTranslations } from 'next-intl';
import React, { useState } from 'react';

interface Preferences {
  categories: string[];
  channels: string[];
  deliveryTiming: string;
  language: 'ar' | 'en' | 'both';
  format: 'brief' | 'detailed';
}

export default function SubscriberPreferenceCenter({ subscriberId }: { subscriberId: string }) {
  const t = useTranslations('newsletter');
  const [prefs, setPrefs] = useState<Preferences>({
    categories: [],
    channels: ['email'],
    deliveryTiming: 'any',
    language: 'ar',
    format: 'detailed',
  });
  const [isSaved, setIsSaved] = useState(false);
  const [isSubscribingPush, setIsSubscribingPush] = useState(false);

  const categories = [
    { id: 'politics', label: 'سياسة', icon: Globe },
    { id: 'tech', label: 'تقنية', icon: Bell },
    { id: 'sports', label: 'رياضة', icon: CheckCircle2 },
    { id: 'economy', label: 'اقتصاد', icon: LayoutList },
  ];

  const handleToggleCategory = (id: string) => {
    setPrefs(prev => ({
      ...prev,
      categories: prev.categories.includes(id)
        ? prev.categories.filter(c => c !== id)
        : [...prev.categories, id]
    }));
  };

  const handleSubscribePush = async () => {
    setIsSubscribingPush(true);
    try {
      const registration = await navigator.serviceWorker.register('/sw.js');
      const subscription = await registration.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: 'VAPID_PUBLIC_KEY_MOCK' // Replace with real key from config
      });
      
      // Send to backend
      console.log('Push Subscription:', subscription);
      setPrefs(prev => ({ ...prev, channels: [...prev.channels, 'push'] }));
    } catch (e) {
      console.error('Push registration failed', e);
    } finally {
      setIsSubscribingPush(false);
    }
  };

  const handleSave = async () => {
    // In real app: fetch(`${API}/newsletters/subscribers/${subscriberId}/preferences`, { method: 'POST', body: JSON.stringify(prefs)})
    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 3000);
  };

  return (
    <div className="max-w-2xl mx-auto bg-white dark:bg-gray-900 rounded-2xl shadow-xl overflow-hidden border border-gray-100 dark:border-gray-800">
      <div className="bg-primary-600 p-8 text-white relative overflow-hidden">
        <div className="relative z-10">
          <h2 className="text-2xl font-bold mb-2">تخصيص تجربتك الإخبارية</h2>
          <p className="opacity-90">تحكم في ما تستقبله، متى، وكيف.</p>
        </div>
        <Mail className="absolute -right-4 -bottom-4 w-32 h-32 opacity-10 transform rotate-12" />
      </div>

      <div className="p-8 space-y-8">
        {/* Topic Selection */}
        <section>
          <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
            <LayoutList className="w-5 h-5 text-primary-500" />
            المواضيع المفضلة
          </h3>
          <div className="grid grid-cols-2 gap-3">
            {categories.map(cat => (
              <button
                key={cat.id}
                onClick={() => handleToggleCategory(cat.id)}
                className={`flex items-center gap-3 p-4 rounded-xl border transition-all ${
                  prefs.categories.includes(cat.id)
                    ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20 text-primary-700 dark:text-primary-300'
                    : 'border-gray-200 dark:border-gray-700 hover:border-primary-200'
                }`}
              >
                <cat.icon className="w-5 h-5" />
                <span className="font-medium">{cat.label}</span>
              </button>
            ))}
          </div>
        </section>

        {/* Channels */}
        <section>
          <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
            <MessageCircle className="w-5 h-5 text-primary-500" />
            قنوات الاستلام
          </h3>
          <div className="space-y-3">
            <div className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-800/50 rounded-xl">
              <div className="flex items-center gap-3">
                <Mail className="w-5 h-5 text-gray-400" />
                <div>
                  <p className="font-bold">البريد الإلكتروني</p>
                  <p className="text-xs text-gray-500">نشرات MJML تفاعلية</p>
                </div>
              </div>
              <div className="w-12 h-6 bg-primary-500 rounded-full relative">
                <div className="absolute right-1 top-1 w-4 h-4 bg-white rounded-full shadow" />
              </div>
            </div>

            <div className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-800/50 rounded-xl">
              <div className="flex items-center gap-3">
                <Bell className="w-5 h-5 text-gray-400" />
                <div>
                  <p className="font-bold">إشعارات المتصفح</p>
                  <p className="text-xs text-gray-500">لأهم الأخبار العاجلة</p>
                </div>
              </div>
              <button 
                onClick={handleSubscribePush}
                disabled={isSubscribingPush || prefs.channels.includes('push')}
                className={`px-4 py-1.5 rounded-lg text-sm font-bold transition-all ${
                  prefs.channels.includes('push')
                    ? 'bg-green-100 text-green-700 cursor-default'
                    : 'bg-primary-500 text-white hover:bg-primary-600'
                }`}
              >
                {prefs.channels.includes('push') ? 'مفعل' : isSubscribingPush ? 'جاري تفعيل...' : 'تفعيل الآن'}
              </button>
            </div>
          </div>
        </section>

        {/* Timing */}
        <section>
          <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
            <Clock className="w-5 h-5 text-primary-500" />
            توقيت الإرسال المفضل
          </h3>
          <div className="flex gap-4">
            {['any', '08:00', '20:00'].map(time => (
              <button
                key={time}
                onClick={() => setPrefs(prev => ({ ...prev, deliveryTiming: time }))}
                className={`px-6 py-2 rounded-full border text-sm font-bold transition-all ${
                  prefs.deliveryTiming === time
                    ? 'bg-primary-600 border-primary-600 text-white'
                    : 'border-gray-200 dark:border-gray-700'
                }`}
              >
                {time === 'any' ? 'أي وقت' : time === '08:00' ? 'صباحاً' : 'مساءً'}
              </button>
            ))}
          </div>
        </section>

        <button
          onClick={handleSave}
          className="w-full py-4 bg-primary-600 text-white rounded-xl font-bold flex items-center justify-center gap-2 hover:bg-primary-700 transition-all shadow-lg active:scale-95"
        >
          {isSaved ? <CheckCircle2 className="w-5 h-5" /> : null}
          {isSaved ? 'تم الحفظ بنجاح' : 'حفظ التفضيلات'}
        </button>
      </div>
    </div>
  );
}
