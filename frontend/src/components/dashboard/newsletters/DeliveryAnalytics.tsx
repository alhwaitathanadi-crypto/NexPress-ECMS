'use client';

import { motion } from 'framer-motion';
import { 
  BarChart3, 
  MousePointer2, 
  Eye, 
  Share2, 
  TrendingUp, 
  Mail, 
  Bell, 
  Users 
} from 'lucide-react';
import React from 'react';

interface AnalyticsProps {
  stats: {
    sent: number;
    opened: number;
    clicked: number;
    openRate: number;
    clickRate: number;
    channelStats: {
      email: { sent: number; opened: number };
      push: { sent: number; opened: number };
      whatsapp: { shares: number };
    };
  };
}

export default function DeliveryAnalytics({ stats }: AnalyticsProps) {
  const cards = [
    { label: 'إجمالي التوزيع', value: stats.sent, icon: Users, color: 'text-blue-500', bg: 'bg-blue-50 dark:bg-blue-900/20' },
    { label: 'نسبة الفتح', value: `${stats.openRate.toFixed(1)}%`, icon: Eye, color: 'text-green-500', bg: 'bg-green-50 dark:bg-green-900/20' },
    { label: 'نسبة النقر', value: `${stats.clickRate.toFixed(1)}%`, icon: MousePointer2, color: 'text-purple-500', bg: 'bg-purple-50 dark:bg-purple-900/20' },
    { label: 'مشاركات واتساب', value: stats.channelStats.whatsapp.shares, icon: Share2, color: 'text-emerald-500', bg: 'bg-emerald-50 dark:bg-emerald-900/20' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="text-xl font-bold flex items-center gap-2">
          <BarChart3 className="w-6 h-6 text-primary-500" />
          تحليلات الحملة
        </h3>
        <span className="text-xs px-2 py-1 bg-green-100 text-green-700 rounded-full font-bold">مباشر</span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {cards.map((card, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className={`p-6 rounded-2xl border border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-900 shadow-sm`}
          >
            <div className={`w-12 h-12 rounded-xl ${card.bg} flex items-center justify-center mb-4`}>
              <card.icon className={`w-6 h-6 ${card.color}`} />
            </div>
            <p className="text-sm text-gray-500 dark:text-gray-400 mb-1">{card.label}</p>
            <p className="text-2xl font-black">{card.value}</p>
          </motion.div>
        ))}
      </div>

      {/* Channel Performance */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="p-6 bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800">
          <h4 className="font-bold mb-4 flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-primary-500" />
            أداء القنوات
          </h4>
          <div className="space-y-4">
            <div>
              <div className="flex justify-between text-sm mb-2">
                <span className="flex items-center gap-2"><Mail className="w-4 h-4" /> البريد الإلكتروني</span>
                <span className="font-bold">{stats.channelStats.email.opened} فتح</span>
              </div>
              <div className="h-2 bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden">
                <motion.div 
                  initial={{ width: 0 }}
                  animate={{ width: `${(stats.channelStats.email.opened / (stats.channelStats.email.sent || 1)) * 100}%` }}
                  className="h-full bg-primary-500" 
                />
              </div>
            </div>
            <div>
              <div className="flex justify-between text-sm mb-2">
                <span className="flex items-center gap-2"><Bell className="w-4 h-4" /> الإشعارات</span>
                <span className="font-bold">{stats.channelStats.push.opened} فتح</span>
              </div>
              <div className="h-2 bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden">
                <motion.div 
                  initial={{ width: 0 }}
                  animate={{ width: `${(stats.channelStats.push.opened / (stats.channelStats.push.sent || 1)) * 100}%` }}
                  className="h-full bg-orange-500" 
                />
              </div>
            </div>
          </div>
        </div>

        <div className="p-6 bg-gray-900 text-white rounded-2xl relative overflow-hidden">
          <div className="relative z-10">
            <h4 className="font-bold mb-2">رؤية نكست بريس</h4>
            <p className="text-sm text-gray-400">
              تحليل Gemini: "تفاعل الجمهور مع أخبار التقنية أعلى بنسبة 25% في الصباح. نقترح زيادة وتيرة ملخصات الـ Tech Cohort."
            </p>
          </div>
          <TrendingUp className="absolute -right-8 -bottom-8 w-40 h-40 opacity-5" />
        </div>
      </div>
    </div>
  );
}
