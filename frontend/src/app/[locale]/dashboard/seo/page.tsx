"use client";

import React, { useState } from 'react';
import { useTranslations } from 'next-intl';
import { 
  LineChart, 
  Link2Off, 
  Search, 
  AlertTriangle, 
  CheckCircle2, 
  ExternalLink,
  Loader2,
  RefreshCcw,
  BarChart4
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import useSWR from 'swr';
import { format } from 'date-fns';
import { ar } from 'date-fns/locale';

import api from '@/services/api';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

interface SEOAuditResult {
  id: string;
  title: string;
  score: number;
  author: string;
  createdAt: string;
  status: string;
}

interface BrokenLinkResult {
  articleId: string;
  articleTitle: string;
  url: string;
  status: number | string;
}

const fetcher = (url: string) => api.get(url).then(res => res.data);

export default function SEOPage() {
  const t = useTranslations('Sidebar');
  const [activeTab, setActiveTab] = useState<'audit' | 'links'>('audit');

  // Fetch data
  const { data: audits, error: auditError, isLoading: auditLoading, mutate: mutateAudits } = useSWR<SEOAuditResult[]>(
    '/articles/seo/bulk-audit?limit=20', 
    fetcher
  );

  const { data: brokenLinks, error: linksError, isLoading: linksLoading, mutate: mutateLinks } = useSWR<BrokenLinkResult[]>(
    '/articles/seo/broken-links?limit=50', 
    fetcher
  );

  const averageScore = audits?.length 
    ? Math.round(audits.reduce((acc, curr) => acc + curr.score, 0) / audits.length) 
    : 0;

  const getScoreColor = (score: number) => {
    if (score >= 80) return "text-emerald-500 bg-emerald-500/10 border-emerald-200";
    if (score >= 50) return "text-amber-500 bg-amber-500/10 border-amber-200";
    return "text-red-500 bg-red-500/10 border-red-200";
  };

  return (
    <div className="p-6 md:p-10 space-y-10 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="flex flex-col gap-2">
          <h1 className="text-3xl font-black tracking-tight flex items-center gap-3">
            <div className="p-2 bg-primary/10 rounded-2xl text-primary border border-primary/20">
              <Search size={28} />
            </div>
            {t('seo')}
          </h1>
          <p className="text-muted-foreground">مركز التحكم الشامل بصحة محركات البحث (SEO) للموقع والمقالات.</p>
        </div>
      </div>

      {/* Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-background border border-border p-8 rounded-[2.5rem] shadow-sm flex items-center justify-between group">
          <div className="space-y-2">
            <span className="text-sm font-bold text-muted-foreground">متوسط صحة السيو</span>
            <div className="flex items-end gap-2">
              <span className="text-4xl font-black tracking-tight">{averageScore}%</span>
            </div>
          </div>
          <div className="w-16 h-16 rounded-2xl bg-primary/10 text-primary flex items-center justify-center group-hover:scale-110 transition-transform">
            <LineChart size={32} />
          </div>
        </div>
        <div className="bg-background border border-border p-8 rounded-[2.5rem] shadow-sm flex items-center justify-between group">
          <div className="space-y-2">
            <span className="text-sm font-bold text-muted-foreground">مقالات مفحوصة (مؤخراً)</span>
            <div className="flex items-end gap-2">
              <span className="text-4xl font-black tracking-tight">{audits?.length || 0}</span>
            </div>
          </div>
          <div className="w-16 h-16 rounded-2xl bg-emerald-500/10 text-emerald-500 flex items-center justify-center group-hover:scale-110 transition-transform">
            <CheckCircle2 size={32} />
          </div>
        </div>
        <div className="bg-background border border-border p-8 rounded-[2.5rem] shadow-sm flex items-center justify-between group">
          <div className="space-y-2">
            <span className="text-sm font-bold text-muted-foreground">روابط مكسورة محتملة</span>
            <div className="flex items-end gap-2">
              <span className="text-4xl font-black tracking-tight text-red-500">{brokenLinks?.length || 0}</span>
            </div>
          </div>
          <div className="w-16 h-16 rounded-2xl bg-red-500/10 text-red-500 flex items-center justify-center group-hover:scale-110 transition-transform">
            <Link2Off size={32} />
          </div>
        </div>
      </div>

      <div className="bg-background rounded-[3rem] border border-border shadow-xl shadow-muted/20 overflow-hidden">
        <div className="flex items-center gap-2 p-4 border-b border-border bg-muted/30">
          <Button 
            variant={activeTab === 'audit' ? 'default' : 'ghost'} 
            onClick={() => setActiveTab('audit')}
            className={cn("rounded-2xl font-bold gap-2", activeTab === 'audit' ? "shadow-md shadow-primary/20" : "")}
          >
            <BarChart4 size={18} /> فحص المقالات
          </Button>
          <Button 
            variant={activeTab === 'links' ? 'default' : 'ghost'} 
            onClick={() => setActiveTab('links')}
            className={cn("rounded-2xl font-bold gap-2", activeTab === 'links' ? "shadow-md shadow-primary/20" : "")}
          >
            <Link2Off size={18} /> الروابط المكسورة
            {brokenLinks && brokenLinks.length > 0 && (
              <span className="bg-red-500 text-white text-[10px] px-2 py-0.5 rounded-full ml-1">{brokenLinks.length}</span>
            )}
          </Button>
          <div className="flex-1" />
          <Button variant="outline" size="icon" className="rounded-xl border-border" onClick={() => activeTab === 'audit' ? mutateAudits() : mutateLinks()}>
             <RefreshCcw size={18} className={cn((auditLoading || linksLoading) && "animate-spin")} />
          </Button>
        </div>

        <div className="p-0">
          <AnimatePresence mode="wait">
            {activeTab === 'audit' && (
              <motion.div
                key="audit"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="overflow-x-auto"
              >
                <table className="w-full text-right">
                  <thead>
                    <tr className="bg-muted/10 border-b border-border">
                      <th className="px-8 py-5 font-black text-xs text-muted-foreground uppercase tracking-widest">المقال</th>
                      <th className="px-8 py-5 font-black text-xs text-muted-foreground uppercase tracking-widest text-center">النتيجة</th>
                      <th className="px-8 py-5 font-black text-xs text-muted-foreground uppercase tracking-widest">الكاتب</th>
                      <th className="px-8 py-5 font-black text-xs text-muted-foreground uppercase tracking-widest">التاريخ</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border/50">
                    {auditLoading ? (
                      <tr><td colSpan={4} className="px-8 py-20 text-center text-muted-foreground font-bold flex justify-center items-center gap-3"><Loader2 className="animate-spin"/> جاري الفحص...</td></tr>
                    ) : audits?.length === 0 ? (
                      <tr><td colSpan={4} className="px-8 py-20 text-center text-muted-foreground font-bold">لا توجد مقالات قريبة للفحص</td></tr>
                    ) : (
                      audits?.map((audit) => (
                        <tr key={audit.id} className="hover:bg-muted/20 transition-colors group">
                          <td className="px-8 py-5 max-w-sm">
                            <span className="text-sm font-bold line-clamp-1">{audit.title}</span>
                          </td>
                          <td className="px-8 py-5 text-center">
                            <Badge variant="outline" className={cn("font-black text-xs", getScoreColor(audit.score))}>
                              {audit.score} / 100
                            </Badge>
                          </td>
                          <td className="px-8 py-5 text-sm text-muted-foreground">{audit.author}</td>
                          <td className="px-8 py-5 text-[11px] text-muted-foreground font-medium">
                            {format(new Date(audit.createdAt), 'dd MMM yyyy', { locale: ar })}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </motion.div>
            )}

            {activeTab === 'links' && (
              <motion.div
                key="links"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="overflow-x-auto"
              >
                <table className="w-full text-right">
                  <thead>
                    <tr className="bg-muted/10 border-b border-border">
                      <th className="px-8 py-5 font-black text-xs text-muted-foreground uppercase tracking-widest">الرابط المكسور</th>
                      <th className="px-8 py-5 font-black text-xs text-muted-foreground uppercase tracking-widest">الخطأ (Status)</th>
                      <th className="px-8 py-5 font-black text-xs text-muted-foreground uppercase tracking-widest">مصدر المقال</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border/50">
                    {linksLoading ? (
                      <tr><td colSpan={3} className="px-8 py-20 text-center text-muted-foreground font-bold flex flex-col items-center gap-4"><Loader2 className="animate-spin" size={32}/> جاري الزحف والتحقق من الروابط...</td></tr>
                    ) : !brokenLinks || brokenLinks.length === 0 ? (
                      <tr>
                        <td colSpan={3} className="px-8 py-24 text-center">
                          <CheckCircle2 size={48} className="mx-auto text-emerald-500/20 mb-4" />
                          <p className="text-emerald-600 font-bold">ممتاز! جميع الروابط الخارجية في المقالات تعمل بشكل سليم.</p>
                        </td>
                      </tr>
                    ) : (
                      brokenLinks.map((link, i) => (
                        <tr key={i} className="hover:bg-red-500/5 transition-colors group">
                          <td className="px-8 py-5">
                            <div className="flex items-center gap-3">
                              <AlertTriangle size={16} className="text-amber-500 shrink-0" />
                              <a href={link.url} target="_blank" rel="noopener noreferrer" className="text-sm font-medium text-blue-600 hover:underline max-w-sm truncate block" dir="ltr">
                                {link.url}
                              </a>
                            </div>
                          </td>
                          <td className="px-8 py-5">
                            <Badge variant="destructive" className="font-bold gap-1 bg-red-500/10 text-red-600 hover:bg-red-500/20 border-red-200">
                              {link.status}
                            </Badge>
                          </td>
                          <td className="px-8 py-5">
                            <div className="flex flex-col gap-1 max-w-xs">
                              <span className="text-sm font-bold truncate">{link.articleTitle}</span>
                              <a href={`/ar/dashboard/articles/${link.articleId}`} target="_blank" className="text-primary text-[11px] font-black flex items-center gap-1 hover:underline w-fit">
                                <ExternalLink size={10} /> تحرير المقال للإصلاح
                              </a>
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
