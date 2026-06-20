'use client';

import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { 
  TrendingUp, Users, FileText, Eye, ArrowUpRight, Calendar, Download 
} from 'lucide-react';
import Link from 'next/link';
import { useTranslations, useLocale } from 'next-intl';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  AreaChart, Area, PieChart, Pie, Cell, Legend 
} from 'recharts';

import api from '@/services/api';


const COLORS = ['#6366f1', '#8b5cf6', '#ec4899', '#f43f5e', '#f97316', '#eab308'];

export default function AnalyticsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = React.use(params);
  const t = useTranslations('Analytics');
  const isRtl = locale === 'ar';

  const { data: overview, isLoading: isOverviewLoading } = useQuery({
    queryKey: ['analytics-overview'],
    queryFn: async () => {
      const res = await api.get('/analytics/overview');
      return res.data;
    }
  });

  const { data: engagement, isLoading: isEngagementLoading } = useQuery({
    queryKey: ['analytics-engagement'],
    queryFn: async () => {
      const res = await api.get('/analytics/engagement');
      return res.data;
    }
  });

  const { data: growth, isLoading: isGrowthLoading } = useQuery({
    queryKey: ['analytics-growth'],
    queryFn: async () => {
      const res = await api.get('/analytics/growth');
      return res.data;
    }
  });

  const { data: categories, isLoading: isCategoriesLoading } = useQuery({
    queryKey: ['analytics-categories'],
    queryFn: async () => {
      const res = await api.get('/analytics/categories');
      return res.data;
    }
  });

  const { data: topArticles, isLoading: isTopArticlesLoading } = useQuery({
    queryKey: ['analytics-top-articles'],
    queryFn: async () => {
      const res = await api.get('/analytics/top-articles?limit=10');
      return res.data;
    }
  });

  const { data: realtimeCount } = useQuery({
    queryKey: ['analytics-realtime'],
    queryFn: async () => {
      const res = await api.get('/analytics/realtime');
      return res.data;
    },
    refetchInterval: 15000, // Refresh every 15s
  });

  const { data: devices } = useQuery({
    queryKey: ['analytics-devices'],
    queryFn: async () => {
      const res = await api.get('/analytics/devices');
      return res.data;
    }
  });

  const { data: referrers } = useQuery({
    queryKey: ['analytics-referrers'],
    queryFn: async () => {
      const res = await api.get('/analytics/referrers');
      return res.data;
    }
  });

  const stats = [
    { label: t('totalViews') || 'إجمالي المشاهدات', value: overview?.totalViews || 0, icon: <Eye />, color: 'bg-blue-500', trend: '+12.5%' },
    { label: t('totalSubscribers') || 'المشتركون', value: overview?.totalSubscribers || 0, icon: <Users />, color: 'bg-indigo-500', trend: '+5.2%' },
    { label: t('activeSubscribers') || 'المشتركون النشطون', value: overview?.activeSubscribers || 0, icon: <TrendingUp />, color: 'bg-emerald-500', trend: '+2.1%' },
    { label: t('totalArticles') || 'المقالات المنشورة', value: overview?.totalArticles || 0, icon: <FileText />, color: 'bg-amber-500', trend: '+8.4%' },
  ];

  return (
    <div className={`p-8 space-y-10 max-w-[1600px] mx-auto ${isRtl ? 'text-right' : 'text-left'}`} dir={isRtl ? 'rtl' : 'ltr'}>
      {/* Real-time Pulse Status */}
      <div className="flex items-center gap-4 bg-primary/5 border border-primary/20 p-4 rounded-3xl">
        <div className="relative">
          <div className="w-12 h-12 bg-primary/20 rounded-2xl flex items-center justify-center text-primary">
            <Users size={24} />
          </div>
          <span className="absolute -top-1 -right-1 w-4 h-4 bg-green-500 border-4 border-background rounded-full animate-pulse" />
        </div>
        <div className="flex-1">
          <h2 className="text-xl font-black tabular-nums">{realtimeCount || 0}</h2>
          <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">زائر نشط الآن</p>
        </div>
        <div className="hidden md:flex gap-2">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="w-1.5 h-6 bg-primary/20 rounded-full overflow-hidden relative">
              <motion.div 
                animate={{ height: ['20%', '80%', '40%'] }} 
                transition={{ duration: 1, repeat: Infinity, delay: i * 0.2 }}
                className="absolute bottom-0 w-full bg-primary" 
              />
            </div>
          ))}
        </div>
      </div>

      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-1">
          <h1 className="text-4xl font-black tracking-tight flex items-center gap-3">
            <div className="p-3 bg-primary/10 rounded-2xl text-primary">
              <TrendingUp size={32} />
            </div>
            {t('title') || 'تحليلات الأداء'}
          </h1>
          <p className="text-muted-foreground font-medium text-sm antialiased uppercase tracking-widest opacity-60">
            {t('subtitle') || 'نظرة شاملة على أداء المحتوى والجمهور'}
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button className="flex items-center gap-2 px-4 py-2.5 bg-card border border-border rounded-xl text-xs font-bold hover:bg-muted transition-all shadow-sm">
            <Calendar size={14} />
            <span>آخر 30 يوم</span>
          </button>
          <button className="flex items-center gap-2 px-4 py-2.5 bg-primary text-primary-foreground rounded-xl text-xs font-black hover:shadow-lg hover:shadow-primary/20 transition-all shadow-xl">
            <Download size={14} />
            <span>تصدير البيانات</span>
          </button>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="group bg-card border border-border/50 p-6 rounded-[2.5rem] shadow-sm hover:shadow-xl hover:translate-y-[-4px] transition-all duration-500 relative overflow-hidden"
          >
            <div className={`absolute top-0 right-0 w-32 h-32 ${stat.color} opacity-[0.03] rounded-bl-full transition-transform group-hover:scale-110`} />
            <div className="flex items-start justify-between relative z-10">
              <div className={`p-4 ${stat.color} text-white rounded-2xl shadow-lg`}>
                {stat.icon}
              </div>
              <div className="flex items-center gap-1 text-[10px] font-black text-emerald-500 bg-emerald-500/10 px-2 py-1 rounded-full">
                <ArrowUpRight size={10} />
                {stat.trend}
              </div>
            </div>
            <div className="mt-6 space-y-1 relative z-10">
              <p className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">{stat.label}</p>
              <h3 className="text-3xl font-black tabular-nums tracking-tighter">
                {isOverviewLoading ? '...' : stat.value.toLocaleString()}
              </h3>
            </div>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Engagement Area Chart */}
        <div className="lg:col-span-2 bg-card border border-border/50 rounded-[3rem] p-8 shadow-xl relative overflow-hidden group">
          <div className="flex items-center justify-between mb-10">
            <div className="space-y-1">
              <h3 className="text-xl font-black">{t('engagementTrend') || 'تفاعل القراء'}</h3>
              <p className="text-[10px] text-muted-foreground font-medium uppercase tracking-widest">إجمالي المشاهدات اليومية للمقالات</p>
            </div>
            <div className="flex items-center gap-2 p-1 bg-muted rounded-xl border border-border">
              <button className="px-3 py-1.5 text-[10px] font-black bg-card shadow-sm rounded-lg border border-border">يومي</button>
              <button className="px-3 py-1.5 text-[10px] font-bold text-muted-foreground hover:text-foreground transition-all">أسبوعي</button>
            </div>
          </div>
          
          <div className="h-[350px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={engagement || []}>
                <defs>
                  <linearGradient id="colorViews" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(0,0,0,0.05)" />
                <XAxis 
                  dataKey="date" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fontSize: 10, fontWeight: 700 }}
                  tickFormatter={(str) => new Date(str).toLocaleDateString(locale === 'ar' ? 'ar-EG' : 'en-US', { day: 'numeric', month: 'short' })}
                />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fontWeight: 700 }} />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: 'rgba(255,255,255,0.9)', 
                    borderRadius: '20px', 
                    border: 'none', 
                    boxShadow: '0 20px 50px rgba(0,0,0,0.1)',
                    backdropFilter: 'blur(10px)',
                    WebkitBackdropFilter: 'blur(10px)'
                  }} 
                />
                <Area 
                  type="monotone" 
                  dataKey="views" 
                  stroke="#6366f1" 
                  strokeWidth={4}
                  fillOpacity={1} 
                  fill="url(#colorViews)" 
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Category Distribution Pie */}
        <div className="bg-card border border-border/50 rounded-[3rem] p-8 shadow-xl flex flex-col items-center">
          <div className="w-full space-y-1 mb-8">
            <h3 className="text-xl font-black">{t('categories') || 'توزيع المحتوى'}</h3>
            <p className="text-[10px] text-muted-foreground font-medium uppercase tracking-widest">المقالات حسب التصنيف</p>
          </div>
          
          <div className="h-[300px] w-full relative">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={categories || []}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={100}
                  paddingAngle={5}
                  dataKey="count"
                >
                  {categories?.map((entry: any, index: number) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Subscriber Growth Bar Chart */}
        <div className="bg-card border border-border/50 rounded-[3rem] p-8 shadow-xl">
          <div className="flex items-center justify-between mb-8">
            <div className="space-y-1">
              <h3 className="text-xl font-black">{t('growth') || 'نمو المشتركين'}</h3>
              <p className="text-[10px] text-muted-foreground font-medium uppercase tracking-widest">عدد الاشتراكات الجديدة يومياً</p>
            </div>
            <Users size={24} className="text-muted-foreground opacity-20" />
          </div>
          
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={growth || []}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(0,0,0,0.05)" />
                <XAxis 
                  dataKey="date" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fontSize: 10, fontWeight: 700 }}
                  tickFormatter={(str) => new Date(str).toLocaleDateString(locale === 'ar' ? 'ar-EG' : 'en-US', { day: 'numeric', month: 'short' })}
                />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fontWeight: 700 }} />
                <Tooltip />
                <Bar dataKey="count" fill="#8b5cf6" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Top Articles List */}
        <div className="bg-card border border-border/50 rounded-[3rem] p-8 shadow-xl overflow-hidden">
          <div className="flex items-center justify-between mb-8">
            <div className="space-y-1">
              <h3 className="text-xl font-black">{t('topArticles') || 'المقالات الأكثر قراءة'}</h3>
              <p className="text-[10px] text-muted-foreground font-medium uppercase tracking-widest">أفضل 10 مقالات أداءً</p>
            </div>
            <div className="p-2 bg-amber-500/10 rounded-xl text-amber-500">
              <TrendingUp size={20} />
            </div>
          </div>
          
          <div className="space-y-4">
            {topArticles?.map((article: any, i: number) => (
              <Link 
                key={article.id} 
                href={`/${locale}/dashboard/analytics/articles/${article.id}`}
                className="flex items-center gap-4 group hover:bg-primary/5 p-2 rounded-2xl transition-all"
              >
                <div className="w-8 h-8 rounded-lg bg-muted flex items-center justify-center text-xs font-black text-muted-foreground transition-colors group-hover:bg-primary/20 group-hover:text-primary shrink-0">
                  {i + 1}
                </div>
                <div className="flex-grow min-w-0">
                  <h4 className="text-xs font-black line-clamp-1 group-hover:text-primary transition-colors">{article.title}</h4>
                  <p className="text-[9px] text-muted-foreground font-bold">{article.category?.name || 'Uncategorized'}</p>
                </div>
                <div className="flex items-center gap-1.5 bg-muted/50 px-3 py-1 rounded-full border border-border shrink-0">
                  <Eye size={10} className="text-primary" />
                  <span className="text-[10px] font-black tabular-nums">{article.views.toLocaleString()}</span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Device Distribution */}
        <div className="bg-card border border-border/50 rounded-[3rem] p-8 shadow-xl">
          <div className="space-y-1 mb-8">
            <h3 className="text-xl font-black">{t('devices') || 'الأجهزة المستخدمة'}</h3>
            <p className="text-[10px] text-muted-foreground font-medium uppercase tracking-widest">توزيع الزيارات حسب نوع الجهاز</p>
          </div>
          <div className="h-[250px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={devices || []}
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {devices?.map((entry: any, index: number) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Referrer Distribution */}
        <div className="bg-card border border-border/50 rounded-[3rem] p-8 shadow-xl">
          <div className="space-y-1 mb-8">
            <h3 className="text-xl font-black">{t('referrers') || 'مصادر الزيارات'}</h3>
            <p className="text-[10px] text-muted-foreground font-medium uppercase tracking-widest">أفضل 5 مواقع محيلة للقراء</p>
          </div>
          <div className="h-[250px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={referrers || []} layout="vertical">
                <XAxis type="number" hide />
                <YAxis dataKey="name" type="category" axisLine={false} tickLine={false} tick={{ fontSize: 10, fontWeight: 700 }} width={100} />
                <Tooltip />
                <Bar dataKey="value" fill="#ec4899" radius={[0, 6, 6, 0]} barSize={20} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}
