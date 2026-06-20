'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { format } from 'date-fns';
import { ar, enUS } from 'date-fns/locale';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  ChevronRight,
  Sparkles,
  Send,
  Users,
  Mail,
  Plus,
  Calendar
} from 'lucide-react';
import { useTranslations } from 'next-intl';
import React, { useState } from 'react';
import { toast } from 'react-hot-toast';

import CampaignEditorModal from '@/components/newsletters/CampaignEditorModal';
import api from '@/services/api';

interface NewsletterPageProps {
  params: Promise<{
    locale: string;
  }>;
}

export default function NewslettersPage({ params }: NewsletterPageProps) {
  const { locale } = React.use(params);
  const t = useTranslations('Newsletters');
  const d = useTranslations('Dashboard');
  const qc = useQueryClient();
  const [activeTab, setActiveTab] = useState<'campaigns' | 'subscribers'>('campaigns');
  const [isCreating, setIsCreating] = useState(false);
  const isRtl = locale === 'ar';
  const dateLocale = isRtl ? ar : enUS;

  // Queries
  const { data: campaigns = [], isLoading: loadingCampaigns } = useQuery({
    queryKey: ['newsletter-campaigns'],
    queryFn: () => api.get('/newsletters/campaigns').then(res => res.data),
  });

  const { data: subscribers = [], isLoading: loadingSubscribers } = useQuery({
    queryKey: ['newsletter-subscribers'],
    queryFn: () => api.get('/newsletters/subscribers').then(res => res.data),
  });

  // Mutations
  const sendMutation = useMutation({
    mutationFn: (id: string) => api.post(`/newsletters/campaigns/${id}/send`),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['newsletter-campaigns'] });
      toast.success(t('sendSuccess'));
    },
    onError: () => toast.error(t('errors.sendFailed')),
  });

  const generateAIDigestMutation = useMutation({
    mutationFn: () => api.post('/newsletters/generate-digest'),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['newsletter-campaigns'] });
      toast.success(isRtl ? 'تم إنشاء مسودة النشرة الذكية بنجاح!' : 'AI Digest draft created successfully!');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || (isRtl ? 'فشل إنشاء النشرة' : 'Failed to generate digest'));
    },
  });

  const stats = [
    { label: t('subscriberTable.active'), value: subscribers.length, icon: Users, color: 'text-blue-500', bg: 'bg-blue-50' },
    { label: t('campaignTable.statuses.SENT'), value: campaigns.filter((c: any) => c.status === 'SENT').length, icon: Send, color: 'text-green-500', bg: 'bg-green-50' },
    { label: t('campaignTable.statuses.DRAFT'), value: campaigns.filter((c: any) => c.status === 'DRAFT').length, icon: Mail, color: 'text-amber-500', bg: 'bg-amber-50' },
  ];

  return (
    <div className="space-y-8 p-6 pb-20">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black bg-clip-text text-transparent bg-gradient-to-r from-slate-900 to-slate-500 dark:from-white dark:to-slate-400">
            {t('title')}
          </h1>
          <p className="text-muted-foreground font-medium mt-1 max-w-2xl">
            {t('subtitle')}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={() => generateAIDigestMutation.mutate()}
            disabled={generateAIDigestMutation.isPending}
            className="flex items-center justify-center gap-2 px-6 py-3 bg-amber-500 hover:bg-amber-600 text-white rounded-xl font-medium transition-all shadow-lg shadow-amber-200 dark:shadow-none hover:scale-[1.02] active:scale-[0.98] disabled:opacity-50"
          >
            {generateAIDigestMutation.isPending ? (
              <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
            ) : (
              <Sparkles className="w-5 h-5" />
            )}
            {isRtl ? 'توليد نشرة ذكية (AI)' : 'Generate AI Digest'}
          </button>
          <button
            onClick={() => setIsCreating(true)}
            className="flex items-center justify-center gap-2 px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-medium transition-all shadow-lg shadow-indigo-200 dark:shadow-none hover:scale-[1.02] active:scale-[0.98]"
          >
            <Plus className="w-5 h-5" />
            {t('createCampaign')}
          </button>
        </div>
      </div>

      {/* Stats Quick View */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {stats.map((stat, idx) => (
          <motion.div
            key={idx}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.1 }}
            className="bg-white/60 dark:bg-slate-900/60 backdrop-blur-2xl border border-white/20 dark:border-white/5 p-6 rounded-[2rem] shadow-xl flex items-center gap-6"
          >
            <div className={`p-4 rounded-2xl ${stat.bg} dark:bg-slate-800 shadow-inner`}>
              <stat.icon className={`w-7 h-7 flex-shrink-0 ${stat.color}`} />
            </div>
            <div>
              <p className="text-sm font-bold text-muted-foreground uppercase tracking-widest">{stat.label}</p>
              <h3 className="text-3xl font-black mt-1 text-foreground">{stat.value}</h3>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Tabs Design */}
      <div className="flex border-b border-gray-200 dark:border-gray-700 gap-8">
        {[
          { id: 'campaigns', label: t('tabs.campaigns'), icon: Mail },
          { id: 'subscribers', label: t('tabs.subscribers'), icon: Users },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={`flex items-center gap-2 pb-4 text-sm font-semibold transition-all relative ${
              activeTab === tab.id 
                ? 'text-indigo-600 dark:text-indigo-400' 
                : 'text-gray-400 hover:text-gray-600'
            }`}
          >
            <tab.icon className="w-4 h-4" />
            {tab.label}
            {activeTab === tab.id && (
              <motion.div 
                layoutId="activeTab" 
                className="absolute bottom-0 left-0 right-0 h-0.5 bg-indigo-600 dark:bg-indigo-400 rounded-full" 
              />
            )}
          </button>
        ))}
      </div>

      {/* Main Content Area */}
      <AnimatePresence mode="wait">
        {activeTab === 'campaigns' ? (
          <motion.div
            key="campaigns"
            initial={{ opacity: 0, x: isRtl ? 20 : -20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: isRtl ? -20 : 20 }}
            className="space-y-4"
          >
            {loadingCampaigns ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 w-full">
                 {[1,2,3].map(i => <div key={i} className="h-64 bg-slate-100/50 dark:bg-slate-800/50 backdrop-blur-md rounded-3xl animate-pulse" />)}
              </div>
            ) : campaigns.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-20 bg-white/40 dark:bg-slate-900/40 backdrop-blur-2xl rounded-[2rem] border border-white/20 dark:border-white/5 shadow-2xl text-center w-full min-h-[400px]">
                <div className="p-6 bg-slate-100 dark:bg-slate-800 rounded-full mb-6 shadow-inner">
                  <Mail className="w-12 h-12 text-slate-400 dark:text-slate-500" />
                </div>
                <h3 className="text-2xl font-black text-foreground">{t('campaignTable.noCampaigns')}</h3>
                <button onClick={() => setIsCreating(true)} className="mt-4 px-6 py-2.5 bg-primary/10 hover:bg-primary/20 text-primary rounded-xl font-bold transition-all">{t('createCampaign')}</button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {campaigns.map((campaign: any) => (
                  <motion.div
                    key={campaign.id}
                    layoutId={campaign.id}
                    className="group bg-white dark:bg-gray-800/80 border border-gray-100 dark:border-gray-700 p-6 rounded-2xl shadow-sm hover:shadow-xl hover:shadow-indigo-500/5 transition-all duration-300 relative overflow-hidden"
                  >
                    <div className="flex justify-between items-start mb-4">
                      <span className={`px-3 py-1 rounded-full text-xs font-bold ring-1 ring-inset ${
                        campaign.status === 'SENT' ? 'bg-green-50 text-green-700 ring-green-600/20' :
                        campaign.status === 'DRAFT' ? 'bg-gray-100 text-gray-700 ring-gray-600/20' :
                        'bg-amber-50 text-amber-700 ring-amber-600/20'
                      }`}>
                        {t(`campaignTable.statuses.${campaign.status}`)}
                      </span>
                      {campaign.status === 'DRAFT' && (
                        <button 
                          onClick={() => sendMutation.mutate(campaign.id)}
                          disabled={sendMutation.isPending}
                          className="p-2 bg-indigo-50 dark:bg-indigo-900/40 text-indigo-600 dark:text-indigo-400 rounded-xl hover:bg-indigo-100 transition-colors"
                          title={t('campaignTable.sendNow')}
                        >
                          <Send className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                    
                    <h4 className="text-lg font-bold line-clamp-2 min-h-[3.5rem] group-hover:text-indigo-600 transition-colors">
                      {campaign.subject}
                    </h4>

                    <div className="mt-6 flex flex-col gap-3">
                      <div className="flex items-center gap-2 text-sm text-gray-500">
                        <Calendar className="w-4 h-4" />
                        {format(new Date(campaign.createdAt), 'PPP', { locale: dateLocale })}
                      </div>
                      <div className="flex items-center gap-2 text-sm text-gray-500">
                        <Users className="w-4 h-4" />
                        {t('campaignTable.sentTo')}: {campaign.sentCount || 0}
                      </div>
                    </div>

                    <div className="absolute bottom-0 right-0 p-4 opacity-0 group-hover:opacity-100 transition-opacity">
                      <ChevronRight className="w-5 h-5 text-indigo-600" />
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </motion.div>
        ) : (
          <motion.div
            key="subscribers"
            initial={{ opacity: 0, x: isRtl ? -20 : 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: isRtl ? 20 : -20 }}
            className="bg-white/60 dark:bg-slate-900/60 backdrop-blur-2xl rounded-[2rem] overflow-hidden border border-white/20 dark:border-white/5 shadow-2xl w-full"
          >
            <table className="w-full text-left">
              <thead className="bg-gray-50/50 dark:bg-gray-900/50">
                <tr>
                  <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider">{t('subscriberTable.email')}</th>
                  <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider">{t('subscriberTable.status')}</th>
                  <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider">{t('subscriberTable.tags')}</th>
                  <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider">{t('subscriberTable.date')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
                {subscribers.map((sub: any) => (
                  <tr key={sub.id} className="hover:bg-gray-50/50 dark:hover:bg-gray-700/50 transition-colors">
                    <td className="px-6 py-4 font-medium">{sub.email}</td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium ${sub.isActive ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                        <div className={`w-1.5 h-1.5 rounded-full ${sub.isActive ? 'bg-green-500' : 'bg-red-500'}`} />
                        {t(`subscriberTable.${sub.isActive ? 'active' : 'unsubscribed'}`)}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex flex-wrap gap-1">
                        {sub.tags && sub.tags.map((tag: string) => (
                          <span key={tag} className="px-2 py-0.5 bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 rounded-md text-[10px] font-bold">
                            {tag}
                          </span>
                        ))}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-500">
                      {format(new Date(sub.subscribedAt), 'PPP p', { locale: dateLocale })}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </motion.div>
        )}
      </AnimatePresence>

      <CampaignEditorModal 
        isOpen={isCreating} 
        onClose={() => setIsCreating(false)} 
      />
    </div>
  );
}
