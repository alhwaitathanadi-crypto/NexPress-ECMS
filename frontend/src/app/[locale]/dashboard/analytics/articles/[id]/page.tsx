'use client';

import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { 
  ArrowRight, Eye, Share2, Clock, MousePointer2, Users, Calendar, ChevronLeft
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { use } from 'react';
import { 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend
} from 'recharts';

import api from '@/services/api';


const COLORS = ['#6366f1', '#8b5cf6', '#ec4899', '#f43f5e', '#f97316', '#eab308'];

export default function ArticlePerformancePage({ params }: { params: Promise<{ id: string, locale: string }> }) {
  const { id, locale } = use(params);
  const t = useTranslations('Analytics');
  const isRtl = locale === 'ar';
  const router = useRouter();

  const { data: performance, isLoading } = useQuery({
    queryKey: ['article-performance', id],
    queryFn: async () => {
      const res = await api.get(`/analytics/performance/${id}`);
      return res.data;
    }
  });

  if (isLoading) {
    return (
      <div className="p-8 flex flex-col items-center justify-center min-h-[60vh] gap-4">
        <div className="w-12 h-12 border-4 border-primary rounded-full border-t-transparent animate-spin" />
        <p className="text-muted-foreground font-bold animate-pulse">جاري تحميل بيانات الأداء...</p>
      </div>
    );
  }

  if (!performance) {
    return (
      <div className="p-8 text-center space-y-4">
        <h1 className="text-2xl font-bold">المقال غير موجود أو لا توجد بيانات كافية</h1>
        <button onClick={() => router.back()} className="text-primary flex items-center gap-2 mx-auto">
          <ArrowRight size={16} /> العودة للتحليلات
        </button>
      </div>
    );
  }

  const { metadata, engagement, trends, shares, referrers } = performance;

  // Calculate Engagement Drop-off for Heatmap
  const totalSessions = engagement.totalSessions || 1;
  const heatmapData = [
    { label: 'بداية المقال', threshold: 0, count: totalSessions },
    { label: '25%', threshold: 25, count: engagement.scrollDepth.find((s: any) => s.depth === 25)?.count || 0 },
    { label: '50%', threshold: 50, count: engagement.scrollDepth.find((s: any) => s.depth === 50)?.count || 0 },
    { label: '75%', threshold: 75, count: engagement.scrollDepth.find((s: any) => s.depth === 75)?.count || 0 },
    { label: 'نهاية المقال', threshold: 100, count: engagement.scrollDepth.find((s: any) => s.depth === 100)?.count || 0 },
  ].map(item => ({
    ...item,
    percentage: Math.round((item.count / totalSessions) * 100)
  }));

  const stats = [
    { label: 'إجمالي المشاهدات', value: metadata.views, icon: <Eye />, color: 'bg-blue-500' },
    { label: 'متوسط وقت القراءة', value: `${Math.floor(engagement.avgTime / 60)}:${(engagement.avgTime % 60).toString().padStart(2, '0')}`, icon: <Clock />, color: 'bg-indigo-500' },
    { label: 'إجمالي المشاركات', value: shares.reduce((acc: number, curr: any) => acc + curr.value, 0), icon: <Share2 />, color: 'bg-emerald-500' },
    { label: 'جلسات التفاعل', value: totalSessions, icon: <Users />, color: 'bg-amber-500' },
  ];

  return (
    <div className={`p-8 space-y-10 max-w-[1400px] mx-auto ${isRtl ? 'text-right' : 'text-left'}`} dir={isRtl ? 'rtl' : 'ltr'}>
      {/* Breadcrumbs */}
      <nav className="flex items-center gap-2 text-sm text-muted-foreground mb-4">
        <button onClick={() => router.push(`/${locale}/dashboard/analytics`)} className="hover:text-primary transition-colors">التحليلات</button>
        <ChevronLeft size={16} className={isRtl ? '' : 'rotate-180'} />
        <span className="font-bold text-foreground">أداء المقال</span>
      </nav>

      {/* Header */}
      <div className="space-y-4">
        <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}>
          <h1 className="text-4xl font-black tracking-tight leading-tight">{metadata.title}</h1>
          <div className="flex flex-wrap items-center gap-4 mt-4 text-muted-foreground text-sm font-medium">
             <span className="flex items-center gap-2 bg-muted px-3 py-1 rounded-full text-foreground font-bold">
               <Calendar size={14} /> {new Date(metadata.publishedAt).toLocaleDateString(isRtl ? 'ar-EG' : 'en-US')}
             </span>
             <span className="flex items-center gap-2">الكاتب: <b className="text-foreground">{metadata.author}</b></span>
             <span className="px-3 py-1 bg-primary/10 text-primary rounded-full font-black text-[10px] uppercase">{metadata.category}</span>
          </div>
        </motion.div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="bg-card border border-border/50 p-6 rounded-[2.5rem] shadow-sm relative overflow-hidden"
          >
             <div className="flex items-center gap-4">
               <div className={`p-4 ${stat.color} text-white rounded-2xl shadow-lg`}>{stat.icon}</div>
               <div>
                  <p className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">{stat.label}</p>
                  <h3 className="text-2xl font-black tabular-nums">{stat.value}</h3>
               </div>
             </div>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Trend Area Chart */}
        <div className="lg:col-span-2 bg-card border border-border/50 rounded-[3rem] p-8 shadow-xl">
           <div className="space-y-1 mb-8">
              <h3 className="text-xl font-black">اتجاه المشاهدات</h3>
              <p className="text-[10px] text-muted-foreground font-medium uppercase tracking-widest">أداء المشاهدات في آخر 30 يوم</p>
           </div>
           <div className="h-[350px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={trends.views}>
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
                  tickFormatter={(str) => new Date(str).toLocaleDateString(isRtl ? 'ar-EG' : 'en-US', { day: 'numeric', month: 'short' })}
                />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fontWeight: 700 }} />
                <Tooltip />
                <Area type="monotone" dataKey="count" stroke="#6366f1" strokeWidth={4} fillOpacity={1} fill="url(#colorViews)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Share Distribution */}
        <div className="bg-card border border-border/50 rounded-[3rem] p-8 shadow-xl">
           <div className="space-y-1 mb-8">
              <h3 className="text-xl font-black">توزيع المشاركات</h3>
              <p className="text-[10px] text-muted-foreground font-medium uppercase tracking-widest">أين يشارك القراء هذا المقال؟</p>
           </div>
           <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={shares || []}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={100}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {shares?.map((entry: any, index: number) => (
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
        {/* Engagement Heatmap (Drop-off) */}
        <div className="bg-card border border-border/50 rounded-[3rem] p-8 shadow-xl">
          <div className="space-y-1 mb-8">
            <h3 className="text-xl font-black">عمق التمرير (خريطة الوصول)</h3>
            <p className="text-[10px] text-muted-foreground font-medium uppercase tracking-widest">نسبة القراء الذين وصلوا لكل جزء من المقال</p>
          </div>

          <div className="space-y-6">
            {heatmapData.map((item, i) => (
              <div key={i} className="space-y-2">
                <div className="flex justify-between text-xs font-black uppercase tracking-tighter">
                  <span className="text-muted-foreground">{item.label} ({item.threshold}%)</span>
                  <span>{item.percentage}%</span>
                </div>
                <div className="h-4 bg-muted rounded-full overflow-hidden relative border border-border">
                  <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: `${item.percentage}%` }}
                    transition={{ duration: 1, delay: i * 0.1 }}
                    className={`h-full bg-gradient-to-r ${
                      item.threshold === 100 ? 'from-emerald-500 to-green-400' : 
                      item.threshold === 0 ? 'from-blue-500 to-indigo-400' : 
                      'from-primary to-indigo-400'
                    }`}
                  />
                </div>
              </div>
            ))}
          </div>

          <div className="mt-10 p-6 bg-muted/50 rounded-2xl border border-border">
             <div className="flex items-center gap-3">
                <MousePointer2 className="text-primary" />
                <p className="text-xs font-medium text-muted-foreground leading-relaxed">
                  هذا المخطط يوضح "درجة التمسك" بالقراء. الانخفاض الحاد بين النقاط يشير إلى المحتوى الذي قد يحتاج لمراجعة أو إضافة عناصر مرئية جذابة.
                </p>
             </div>
          </div>
        </div>

        {/* Detailed Referrer Table */}
        <div className="bg-card border border-border/50 rounded-[3rem] p-8 shadow-xl">
          <div className="space-y-1 mb-8">
            <h3 className="text-xl font-black">أهم المصادر</h3>
            <p className="text-[10px] text-muted-foreground font-medium uppercase tracking-widest">من أين يأتي القراء لهذا المقال تحديداً؟</p>
          </div>

          <div className="space-y-4">
            {referrers.map((ref: any, i: number) => (
              <div key={i} className="flex items-center group">
                 <div className="flex-1">
                    <span className="text-xs font-black">{ref.name}</span>
                    <div className="h-1.5 w-full bg-muted rounded-full mt-2 overflow-hidden">
                       <motion.div 
                         initial={{ width: 0 }} 
                         animate={{ width: `${(ref.value / Math.max(...referrers.map((r:any) => r.value))) * 100}%` }}
                         className="h-full bg-pink-500" 
                       />
                    </div>
                 </div>
                 <div className="text-right mr-6">
                    <span className="text-xs font-black tabular-nums">{ref.value}</span>
                    <p className="text-[9px] text-muted-foreground font-black uppercase">زيارة</p>
                 </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
