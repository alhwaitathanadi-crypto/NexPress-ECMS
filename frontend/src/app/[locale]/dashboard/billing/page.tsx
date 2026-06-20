"use client";

import React, { useState } from 'react';
import { useTranslations } from 'next-intl';
import { 
  CreditCard, 
  TrendingUp, 
  Users, 
  DollarSign, 
  ArrowUpRight, 
  ChevronLeft, 
  ChevronRight,
  Download,
  Calendar,
  CheckCircle2,
  Clock
} from 'lucide-react';
import { motion } from 'framer-motion';
import useSWR from 'swr';
import { format } from 'date-fns';
import { ar } from 'date-fns/locale';

import api from '@/services/api';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

interface Stats {
  totalRevenue: number;
  activeSubscriptions: number;
  totalSubscriptions: number;
  premiumSubscriptions: number;
  proSubscriptions: number;
  currency: string;
}

interface Subscription {
  id: string;
  planType: 'FREE' | 'PREMIUM' | 'PRO';
  status: string;
  amount: string;
  currency: string;
  createdAt: string;
  currentPeriodEnd: string;
  user: {
    fullName: string;
    email: string;
  };
}

const fetcher = (url: string) => api.get(url).then(res => res.data);

export default function BillingPage() {
  const t = useTranslations('Sidebar');
  const [page, setPage] = useState(1);
  const limit = 10;

  const { data: stats } = useSWR<Stats>('/admin/subscriptions/stats', fetcher);
  const { data: list, isLoading } = useSWR<{ items: Subscription[], total: number }>(
    `/admin/subscriptions?page=${page}&limit=${limit}`, 
    fetcher
  );

  const totalPages = list ? Math.ceil(list.total / limit) : 0;

  const statCards = [
    { 
      label: 'إجمالي الإيرادات', 
      value: `${stats?.totalRevenue?.toLocaleString()} $`, 
      icon: DollarSign, 
      color: 'text-emerald-600', 
      bg: 'bg-emerald-500/10' 
    },
    { 
      label: 'المشتركين النشطين', 
      value: stats?.activeSubscriptions || 0, 
      icon: Users, 
      color: 'text-blue-600', 
      bg: 'bg-blue-500/10' 
    },
    { 
      label: 'اشتراكات Pro', 
      value: stats?.proSubscriptions || 0, 
      icon: TrendingUp, 
      color: 'text-purple-600', 
      bg: 'bg-purple-500/10' 
    },
    { 
      label: 'متوسط العائد/مستخدم', 
      value: stats?.activeSubscriptions ? `${(stats.totalRevenue / stats.activeSubscriptions).toFixed(1)} $` : '0 $', 
      icon: ArrowUpRight, 
      color: 'text-amber-600', 
      bg: 'bg-amber-500/10' 
    },
  ];

  return (
    <div className="p-6 md:p-10 space-y-10 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="flex flex-col gap-2">
          <h1 className="text-3xl font-black tracking-tight">{t('subscriptions')}</h1>
          <p className="text-muted-foreground">نظرة شاملة على النمو المالي وقائمة المشتركين النشطين.</p>
        </div>
        <Button className="rounded-2xl gap-2 h-12 px-6 font-bold shadow-lg shadow-primary/20">
          <Download size={18} />
          <span>تصدير التقرير المالي</span>
        </Button>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map((card, i) => (
          <motion.div
            key={card.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="bg-background border border-border p-6 rounded-[2.5rem] shadow-sm hover:shadow-md transition-shadow"
          >
            <div className="flex items-center justify-between mb-4">
              <div className={cn("w-12 h-12 rounded-2xl flex items-center justify-center", card.bg, card.color)}>
                <card.icon size={24} />
              </div>
              <Badge variant="outline" className="text-[10px] font-black uppercase text-muted-foreground tracking-wider">
                هذا الشهر
              </Badge>
            </div>
            <div className="flex flex-col">
              <span className="text-sm font-bold text-muted-foreground">{card.label}</span>
              <span className="text-3xl font-black tracking-tight mt-1">{card.value}</span>
            </div>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
        {/* Subscribers Table */}
        <div className="xl:col-span-2 bg-background rounded-[3rem] border border-border shadow-xl shadow-muted/20 overflow-hidden flex flex-col">
          <div className="p-8 border-b border-border flex items-center justify-between">
            <h2 className="text-xl font-black">أحدث المشتركين</h2>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-emerald-500" />
              <span className="text-sm font-bold text-muted-foreground">تحديث تلقائي</span>
            </div>
          </div>
          
          <div className="overflow-x-auto">
            <table className="w-full text-right">
              <thead>
                <tr className="bg-muted/30 border-b border-border">
                  <th className="px-8 py-5 font-black text-xs text-muted-foreground uppercase tracking-widest">المستخدم</th>
                  <th className="px-8 py-5 font-black text-xs text-muted-foreground uppercase tracking-widest">الخطة</th>
                  <th className="px-8 py-5 font-black text-xs text-muted-foreground uppercase tracking-widest">القيمة</th>
                  <th className="px-8 py-5 font-black text-xs text-muted-foreground uppercase tracking-widest">الحالة</th>
                  <th className="px-8 py-5 font-black text-xs text-muted-foreground uppercase tracking-widest">التاريخ</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/50">
                {isLoading ? (
                   Array.from({ length: 5 }).map((_, i) => (
                    <tr key={i} className="animate-pulse">
                      <td colSpan={5} className="px-8 py-8 text-center text-muted-foreground text-sm font-bold">جاري جلب البيانات...</td>
                    </tr>
                  ))
                ) : list?.items.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-8 py-20 text-center">
                      <CreditCard size={48} className="mx-auto text-muted-foreground/20 mb-4" />
                      <p className="text-muted-foreground font-bold">لا يوجد مشتركون حالياً</p>
                    </td>
                  </tr>
                ) : (
                  list?.items.map((sub) => (
                    <tr key={sub.id} className="hover:bg-muted/20 transition-colors group">
                      <td className="px-8 py-5">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-xl bg-muted flex items-center justify-center font-black text-xs group-hover:bg-primary/10 group-hover:text-primary transition-colors">
                            {sub.user.fullName.charAt(0)}
                          </div>
                          <div className="flex flex-col">
                            <span className="text-sm font-bold">{sub.user.fullName}</span>
                            <span className="text-[11px] text-muted-foreground">{sub.user.email}</span>
                          </div>
                        </div>
                      </td>
                      <td className="px-8 py-5">
                        <Badge variant="outline" className={cn(
                          "font-black text-[10px] tracking-widest",
                          sub.planType === 'PRO' ? "border-purple-200 text-purple-600 bg-purple-50" :
                          sub.planType === 'PREMIUM' ? "border-blue-200 text-blue-600 bg-blue-50" : ""
                        )}>
                          {sub.planType}
                        </Badge>
                      </td>
                      <td className="px-8 py-5 text-sm font-black tracking-tight">
                        {parseFloat(sub.amount).toFixed(2)} {sub.currency}
                      </td>
                      <td className="px-8 py-5">
                        <div className="flex items-center gap-2">
                          <div className={cn(
                            "w-2 h-2 rounded-full",
                            sub.status === 'active' ? "bg-emerald-500" : "bg-amber-500"
                          )} />
                          <span className="text-xs font-bold capitalize">{sub.status}</span>
                        </div>
                      </td>
                      <td className="px-8 py-5 text-[11px] text-muted-foreground font-medium">
                        {format(new Date(sub.createdAt), 'dd/MM/yyyy')}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="p-8 border-t border-border mt-auto flex items-center justify-between">
              <Button 
                variant="ghost" 
                size="sm" 
                className="gap-2 font-bold"
                onClick={() => setPage(p => Math.max(1, p - 1))}
                disabled={page === 1}
              >
                <ChevronRight size={16} /> السابق
              </Button>
              <span className="text-xs font-black text-muted-foreground uppercase tracking-widest">
                صفحة {page} من {totalPages}
              </span>
              <Button 
                variant="ghost" 
                size="sm" 
                className="gap-2 font-bold"
                onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                disabled={page === totalPages}
              >
                التالي <ChevronLeft size={16} />
              </Button>
            </div>
          )}
        </div>

        {/* Right Sidebar: Plan Info / Quick Actions */}
        <div className="space-y-6">
          <div className="bg-primary text-white p-8 rounded-[3rem] shadow-xl shadow-primary/20 relative overflow-hidden group">
            <div className="relative z-10 flex flex-col h-full">
              <h3 className="text-xl font-black mb-2 italic">نظام العضويات</h3>
              <p className="text-primary-foreground/80 text-sm leading-relaxed mb-6">
                قم بمراجعة أداء الخطط ومعدل الحفاظ على المشتركين لتحسين العوائد.
              </p>
              <div className="mt-auto flex flex-col gap-3">
                <div className="flex items-center justify-between p-4 bg-white/10 rounded-2xl backdrop-blur-sm">
                  <span className="text-sm font-bold">أفضل خطة أداءً</span>
                  <Badge className="bg-white text-primary font-black uppercase tracking-widest">PRO</Badge>
                </div>
                <div className="flex items-center justify-between p-4 bg-white/10 rounded-2xl backdrop-blur-sm">
                  <span className="text-sm font-bold">معدل التجديد</span>
                  <span className="text-sm font-black">92%</span>
                </div>
              </div>
            </div>
            <CreditCard className="absolute -bottom-10 -left-10 w-48 h-48 text-white/10 -rotate-12 transition-transform group-hover:rotate-0 duration-700" />
          </div>

          <div className="bg-muted/30 p-8 rounded-[3rem] border border-border">
            <h3 className="text-lg font-black mb-6">إجراءات سريعة</h3>
            <div className="flex flex-col gap-4">
              <Button variant="outline" className="w-full justify-start gap-3 h-14 rounded-2xl font-bold bg-background border-border shadow-sm">
                <div className="w-8 h-8 rounded-lg bg-emerald-500/10 text-emerald-600 flex items-center justify-center">
                  <DollarSign size={16} />
                </div>
                إرسال الحوافز المالية
              </Button>
              <Button variant="outline" className="w-full justify-start gap-3 h-14 rounded-2xl font-bold bg-background border-border shadow-sm">
                <div className="w-8 h-8 rounded-lg bg-blue-500/10 text-blue-600 flex items-center justify-center">
                  <Calendar size={16} />
                </div>
                تعديل جدول الخصومات
              </Button>
              <Button variant="outline" className="w-full justify-start gap-3 h-14 rounded-2xl font-bold bg-background border-border shadow-sm">
                <div className="w-8 h-8 rounded-lg bg-purple-500/10 text-purple-600 flex items-center justify-center">
                  <Clock size={16} />
                </div>
                إدارة فترات التجربة
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
