"use client";

import { format } from 'date-fns';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Zap, 
  TrendingUp, 
  MousePointer2, 
  Eye, 
  DollarSign, 
  Plus, 
  Calendar,
  Layout,
  Filter,
  BarChart3,
  Image as ImageIcon,
  Code2,
  ChevronRight,
  ExternalLink,
  Trash2,
  Play,
  Pause
} from 'lucide-react';
import { useTranslations } from 'next-intl';
import React, { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

import { AdsModal, CreateCampaignForm, CreateCreativeForm } from '@/components/dashboard/ads/AdsForms';
import { cn } from '@/lib/utils';
import api from '@/services/api';
import { AdCampaign, AdCreative, AdStats } from '@/types/ads.types';

const AdsDashboard = () => {
  const t = useTranslations('Ads');
  const common = useTranslations('Common');
  const [activeTab, setActiveTab] = useState('overview');
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState<AdStats | null>(null);
  const [campaigns, setCampaigns] = useState<AdCampaign[]>([]);
  const [creatives, setCreatives] = useState<AdCreative[]>([]);
  const [isCampaignModalOpen, setIsCampaignModalOpen] = useState(false);
  const [isCreativeModalOpen, setIsCreativeModalOpen] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [statsRes, campaignsRes, creativesRes] = await Promise.all([
        api.get<AdStats>('/ads/stats'),
        api.get<AdCampaign[]>('/ads/campaigns'),
        api.get<AdCreative[]>('/ads/creatives')
      ]);
      setStats(statsRes.data);
      setCampaigns(campaignsRes.data);
      setCreatives(creativesRes.data);
    } catch (error: any) {
      console.error('Failed to fetch ads data', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteCampaign = async (id: string) => {
    if (!confirm(common('confirmDelete') || 'Are you sure?')) return;
    try {
      await api.delete(`/ads/campaigns/${id}`);
      toast.success(t('campaigns.successDelete'));
      fetchData();
    } catch (error: any) {
      toast.error(error.response?.data?.message || error.message || 'Failed to delete campaign');
    }
  };

  const handleToggleCampaignStatus = async (campaign: AdCampaign) => {
    try {
      await api.patch(`/ads/campaigns/${campaign.id}`, { isActive: !campaign.isActive });
      toast.success(t('campaigns.successUpdate'));
      fetchData();
    } catch (error: any) {
      toast.error(error.response?.data?.message || error.message || 'Failed to update status');
    }
  };

  const handleDeleteCreative = async (id: string) => {
    if (!confirm(common('confirmDelete') || 'Are you sure?')) return;
    try {
      await api.delete(`/ads/creatives/${id}`);
      toast.success(t('creatives.successDelete'));
      fetchData();
    } catch (error: any) {
      toast.error(error.response?.data?.message || error.message || 'Failed to delete creative');
    }
  };

  const tabs = [
    { id: 'overview', name: t('tabs.overview'), icon: BarChart3 },
    { id: 'campaigns', name: t('tabs.campaigns'), icon: Layout },
    { id: 'creatives', name: t('tabs.creatives'), icon: ImageIcon },
    { id: 'placements', name: t('tabs.placements'), icon: Filter },
  ];

  return (
    <div className="p-4 lg:p-8 space-y-8 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black text-foreground tracking-tight flex items-center gap-3">
            <Zap className="text-primary animate-pulse" size={32} />
            {t('title')}
          </h1>
          <p className="text-muted-foreground mt-1 font-medium italic">
            {t('subtitle')}
          </p>
        </div>
        <div className="flex gap-3">
          <button 
            onClick={() => setIsCreativeModalOpen(true)} 
            className="flex items-center gap-2 px-5 py-2.5 bg-card border border-border/50 text-foreground rounded-2xl hover:bg-muted transition-all active:scale-95 text-sm font-bold shadow-sm"
          >
            <Plus size={18} /> {t('creatives.new')}
          </button>
          <button 
            onClick={() => setIsCampaignModalOpen(true)} 
            className="flex items-center gap-2 px-5 py-2.5 bg-primary text-primary-foreground rounded-2xl hover:scale-105 transition-all shadow-lg active:scale-95 text-sm font-bold"
          >
            <Plus size={18} /> {t('campaigns.new')}
          </button>
        </div>
      </div>

      {/* Tabs Menu */}
      <div className="flex items-center gap-2 p-1.5 bg-card/50 sidebar-border rounded-2xl w-fit">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={cn(
              "flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold transition-all relative",
              activeTab === tab.id 
                ? "text-primary" 
                : "text-muted-foreground hover:text-foreground hover:bg-white/5"
            )}
          >
            {activeTab === tab.id && (
              <motion.div 
                layoutId="activeTab" 
                className="absolute inset-0 bg-primary/10 border border-primary/20 rounded-xl" 
                transition={{ type: 'spring', bounce: 0.2, duration: 0.6 }}
              />
            )}
            <tab.icon size={18} />
            <span className="relative z-10">{tab.name}</span>
          </button>
        ))}
      </div>

      {/* CONTENT AREA */}
      <AnimatePresence mode="wait">
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.2 }}
        >
          {activeTab === 'overview' && (
            <div className="space-y-8">
              {/* Stats Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {[
                  { label: t('overview.totalImpressions'), value: stats?.overview?.totalImpressions, icon: Eye, color: 'text-blue-500', bg: 'bg-blue-500/10' },
                  { label: t('overview.totalClicks'), value: stats?.overview?.totalClicks, icon: MousePointer2, color: 'text-emerald-500', bg: 'bg-emerald-500/10' },
                  { label: t('overview.ctr'), value: `${stats?.overview?.avgCtr?.toFixed(2) || 0}%`, icon: TrendingUp, color: 'text-purple-500', bg: 'bg-purple-500/10' },
                  { label: t('overview.revenue'), value: stats?.overview?.totalRevenue?.toLocaleString('ar-EG', { style: 'currency', currency: 'SAR' }), icon: DollarSign, color: 'text-amber-500', bg: 'bg-amber-500/10' },
                ].map((stat, i) => (
                  <div key={i} className="p-6 bg-card border border-border/50 rounded-3xl shadow-sm hover:shadow-md transition-all group">
                    <div className={cn("w-12 h-12 rounded-2xl flex items-center justify-center mb-4 transition-transform group-hover:scale-110", stat.bg)}>
                      <stat.icon size={24} className={stat.color} />
                    </div>
                    <p className="text-sm font-medium text-muted-foreground">{stat.label}</p>
                    <h3 className="text-2xl font-black mt-1 text-foreground">
                      {loading ? '...' : (stat.value !== undefined ? stat.value : 0)}
                    </h3>
                  </div>
                ))}
              </div>

              {/* Real Performance Chart */}
              <div className="bg-card border border-border/50 rounded-[32px] p-8 h-[400px] flex flex-col relative overflow-hidden group">
                 <div className="absolute inset-0 bg-gradient-to-tr from-primary/5 via-transparent to-purple-500/5 opacity-50" />
                 
                 <div className="flex items-center justify-between mb-8 relative z-10">
                    <div>
                       <h3 className="text-xl font-black text-foreground">{t('overview.title')} - {t('charts.performance')}</h3>
                       <p className="text-xs text-muted-foreground font-medium italic">30-day performance trends</p>
                    </div>
                    <div className="flex items-center gap-4 bg-muted/30 p-1 rounded-xl">
                       <span className="flex items-center gap-1.5 text-[10px] font-black px-2 py-1 text-primary"><div className="w-2 h-2 rounded-full bg-primary" /> Impressions</span>
                       <span className="flex items-center gap-1.5 text-[10px] font-black px-2 py-1 text-emerald-500"><div className="w-2 h-2 rounded-full bg-emerald-500" /> Revenue</span>
                    </div>
                 </div>

                 <div className="flex-1 w-full relative z-10 min-h-0">
                    <ResponsiveContainer width="100%" height="100%">
                       <AreaChart data={stats?.chartData || []} margin={{ left: -20, right: 0, top: 0, bottom: 0 }}>
                          <defs>
                             <linearGradient id="colorImpressions" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="#818cf8" stopOpacity={0.3}/>
                                <stop offset="95%" stopColor="#818cf8" stopOpacity={0}/>
                             </linearGradient>
                             <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="#10b981" stopOpacity={0.3}/>
                                <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                             </linearGradient>
                          </defs>
                          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" opacity={0.4} />
                          <XAxis 
                             dataKey="date" 
                             axisLine={false}
                             tickLine={false}
                             tick={{ fill: '#94A3B8', fontSize: 10, fontWeight: 700 }}
                             tickFormatter={(val) => format(new Date(val), 'MMM dd')}
                             dy={10}
                          />
                          <YAxis 
                             axisLine={false}
                             tickLine={false}
                             tick={{ fill: '#94A3B8', fontSize: 10, fontWeight: 700 }}
                          />
                          <Tooltip 
                             contentStyle={{ borderRadius: '20px', border: '1px solid #E2E8F0', padding: '12px' }}
                             labelStyle={{ fontWeight: 900, marginBottom: '4px', fontSize: '12px' }}
                          />
                          <Area 
                             type="monotone" 
                             dataKey="impressions" 
                             stroke="#818cf8" 
                             strokeWidth={3}
                             fillOpacity={1} 
                             fill="url(#colorImpressions)" 
                             animationDuration={2000}
                          />
                          <Area 
                             type="monotone" 
                             dataKey="revenue" 
                             stroke="#10b981" 
                             strokeWidth={3}
                             fillOpacity={1} 
                             fill="url(#colorRevenue)" 
                             animationDuration={2500}
                          />
                       </AreaChart>
                    </ResponsiveContainer>
                 </div>
              </div>
            </div>
          )}

          {activeTab === 'campaigns' && (
            <div className="bg-card border border-border/50 rounded-3xl overflow-hidden shadow-sm">
              <table className="w-full text-start">
                <thead>
                  <tr className="bg-muted/50 border-b border-border/50">
                    <th className="px-6 py-4 text-start text-xs font-black uppercase tracking-wider text-muted-foreground">{t('campaigns.table.name')}</th>
                    <th className="px-6 py-4 text-start text-xs font-black uppercase tracking-wider text-muted-foreground">{t('campaigns.table.status')}</th>
                    <th className="px-6 py-4 text-start text-xs font-black uppercase tracking-wider text-muted-foreground">{t('campaigns.table.dates')}</th>
                    <th className="px-6 py-4 text-start text-xs font-black uppercase tracking-wider text-muted-foreground">{t('campaigns.table.budget')}</th>
                    <th className="px-6 py-4 text-start text-xs font-black uppercase tracking-wider text-muted-foreground">{t('campaigns.table.revenue')}</th>
                    <th className="px-6 py-4"></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/50">
                  {loading ? (
                    <tr><td colSpan={6} className="p-12 text-center text-muted-foreground">Loading...</td></tr>
                  ) : campaigns.length === 0 ? (
                    <tr><td colSpan={6} className="p-12 text-center text-muted-foreground">{t('campaigns.noCampaigns')}</td></tr>
                  ) : (
                    campaigns.map((campaign) => (
                      <tr key={campaign.id} className="hover:bg-muted/30 transition-colors group">
                        <td className="px-6 py-4">
                          <div className="font-bold text-foreground">{campaign.name}</div>
                          <div className="text-[10px] text-muted-foreground truncate max-w-[200px]">{campaign.description}</div>
                        </td>
                        <td className="px-6 py-4">
                          <span className={cn(
                            "px-3 py-1 rounded-lg text-[10px] font-black tracking-widest",
                            campaign.isActive ? "bg-emerald-500/10 text-emerald-500" : "bg-red-500/10 text-red-500"
                          )}>
                            {campaign.status}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-sm text-muted-foreground flex items-center gap-2">
                          <Calendar size={14} /> 
                          {format(new Date(campaign.startDate), 'MMM dd')} - {format(new Date(campaign.endDate), 'MMM dd')}
                        </td>
                        <td className="px-6 py-4 text-sm font-bold text-foreground">
                          {Number(campaign.budget).toLocaleString()} SAR
                        </td>
                        <td className="px-6 py-4 text-sm font-black text-emerald-500">
                          {Number(campaign.totalRevenue).toFixed(2)} SAR
                        </td>
                        <td className="px-6 py-4 text-end">
                           <div className="flex items-center justify-end gap-2">
                             <button 
                               onClick={() => handleToggleCampaignStatus(campaign)}
                               className={cn(
                                 "p-2 rounded-xl transition-all",
                                 campaign.isActive ? "text-amber-500 hover:bg-amber-500/10" : "text-emerald-500 hover:bg-emerald-500/10"
                               )}
                             >
                               {campaign.isActive ? <Pause size={18} /> : <Play size={18} />}
                             </button>
                             <button 
                               onClick={() => handleDeleteCampaign(campaign.id)}
                               className="p-2 text-red-500 hover:bg-red-500/10 rounded-xl transition-all"
                             >
                               <Trash2 size={18} />
                             </button>
                           </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          )}

          {activeTab === 'creatives' && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {loading ? (
                <div className="col-span-full h-48 flex items-center justify-center">Loading...</div>
              ) : creatives.length === 0 ? (
                <div className="col-span-full p-20 text-center bg-card border border-dashed border-border rounded-3xl">
                  <ImageIcon size={48} className="mx-auto text-muted-foreground opacity-20 mb-4" />
                  <p className="font-bold text-muted-foreground">{t('creatives.noCreatives')}</p>
                </div>
              ) : (
                creatives.map((creative) => (
                  <div key={creative.id} className="bg-card border border-border/50 rounded-3xl overflow-hidden hover:shadow-xl transition-all group flex flex-col">
                    <div className="aspect-video bg-muted relative overflow-hidden">
                      {creative.type === 'IMAGE' ? (
                        <img src={creative.content} alt={creative.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center bg-indigo-500/10 text-indigo-500">
                          <Code2 size={40} />
                        </div>
                      )}
                      <div className="absolute top-4 start-4 px-3 py-1 bg-black/60 backdrop-blur-md rounded-full text-[10px] font-black text-white uppercase tracking-widest border border-white/20">
                        {creative.type}
                      </div>
                    </div>
                    <div className="p-6 space-y-4 flex-1 flex flex-col">
                      <div>
                        <div className="flex items-center justify-between">
                          <h4 className="font-bold text-lg text-foreground">{creative.name}</h4>
                          <span className="text-[10px] font-black text-primary px-2 py-0.5 bg-primary/10 rounded-md">
                            {creative.placement}
                          </span>
                        </div>
                        <p className="text-xs text-muted-foreground mt-1 truncate">{creative.targetUrl || 'Internal Promotion'}</p>
                      </div>
                      
                      <div className="grid grid-cols-2 gap-4 py-4 border-y border-border/50">
                        <div>
                          <p className="text-[10px] font-black text-muted-foreground uppercase">{t('overview.totalImpressions')}</p>
                          <p className="text-lg font-black text-foreground">{creative.impressions}</p>
                        </div>
                        <div>
                          <p className="text-[10px] font-black text-muted-foreground uppercase">{t('overview.totalClicks')}</p>
                          <p className="text-lg font-black text-emerald-500">{creative.clicks}</p>
                        </div>
                      </div>

                      <div className="pt-2 mt-auto flex gap-2">
                        <button className="flex-1 py-2.5 bg-card border border-border/50 hover:bg-muted rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 group/btn">
                          {common('edit')} <ChevronRight size={14} className="group-hover/btn:translate-x-1 transition-transform" />
                        </button>
                        <button 
                          onClick={() => handleDeleteCreative(creative.id)}
                          className="p-2.5 bg-red-500/10 text-red-500 hover:bg-red-500 hover:text-white rounded-xl transition-all"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {activeTab === 'placements' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {[
                { id: 'HEADER', name: t('placements.header'), size: '728x90', desc: 'Top of page, high visibility' },
                { id: 'SIDEBAR', name: t('placements.sidebar'), size: '300x600', desc: 'Sticky or inline with widgets' },
                { id: 'IN_ARTICLE', name: t('placements.inArticle'), size: 'Fluid', desc: 'After paragraph 3' },
                { id: 'FOOTER', name: t('placements.footer'), size: '728x90', desc: 'Bottom of the page' },
                { id: 'BETWEEN_RELATED', name: t('placements.betweenRelated'), size: 'Native', desc: 'Embedded in article lists' },
                { id: 'STICKY_MOBILE', name: t('placements.stickyMobile'), size: '320x50', desc: 'Floating bottom bar' },
              ].map(placement => (
                <div key={placement.id} className="p-6 bg-card border border-border/50 rounded-3xl flex items-center gap-6 group hover:border-primary/30 transition-all">
                  <div className="w-16 h-16 rounded-2xl bg-muted/50 flex items-center justify-center text-muted-foreground group-hover:text-primary group-hover:bg-primary/5 transition-all">
                    <Layout size={28} />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <h4 className="font-bold text-foreground">{placement.name}</h4>
                      <span className="text-[10px] font-black text-muted-foreground italic">{placement.size}</span>
                    </div>
                    <p className="text-xs text-muted-foreground mt-1">{placement.desc}</p>
                  </div>
                  <button className="p-2 hover:bg-primary/10 rounded-xl text-primary opacity-0 group-hover:opacity-100 transition-all">
                    <ExternalLink size={18} />
                  </button>
                </div>
              ))}
            </div>
          )}
        </motion.div>
      </AnimatePresence>

      {/* MODALS */}
      <AdsModal 
        isOpen={isCampaignModalOpen} 
        onClose={() => setIsCampaignModalOpen(false)} 
        title={t('campaigns.new')}
      >
        <CreateCampaignForm 
          onClose={() => setIsCampaignModalOpen(false)} 
          onSuccess={() => {
            setIsCampaignModalOpen(false);
            fetchData();
          }} 
        />
      </AdsModal>

      <AdsModal 
        isOpen={isCreativeModalOpen} 
        onClose={() => setIsCreativeModalOpen(false)} 
        title={t('creatives.new')}
      >
        <CreateCreativeForm 
          campaigns={campaigns}
          onClose={() => setIsCreativeModalOpen(false)} 
          onSuccess={() => {
            setIsCreativeModalOpen(false);
            fetchData();
          }} 
        />
      </AdsModal>
    </div>
  );
};

export default AdsDashboard;
