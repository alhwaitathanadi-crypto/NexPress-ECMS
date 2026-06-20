"use client";

import React, { useState } from 'react';
import { useTranslations } from 'next-intl';
import { 
  FlaskConical, 
  Sparkles, 
  History, 
  Settings, 
  Send, 
  Copy, 
  Terminal, 
  Cpu,
  BrainCircuit,
  Zap,
  Check,
  Search,
  ChevronRight,
  ChevronLeft
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import useSWR from 'swr';
import { format } from 'date-fns';
import { ar } from 'date-fns/locale';

import api from '@/services/api';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';

interface AILog {
  id: string;
  action: string;
  prompt: string;
  response: string;
  createdAt: string;
  user: {
    fullName: string;
  };
}

const fetcher = (url: string) => api.get(url).then(res => res.data);

export default function AILabPage() {
  const t = useTranslations('Sidebar');
  const [prompt, setPrompt] = useState('');
  const [isTesting, setIsTesting] = useState(false);
  const [testResponse, setTestResponse] = useState('');
  const [page, setPage] = useState(1);
  const limit = 5;

  const { data: logs, mutate } = useSWR<{ items: AILog[], total: number }>(
    `/ai/admin/logs?page=${page}&limit=${limit}`, 
    fetcher
  );

  const totalPages = logs ? Math.ceil(logs.total / limit) : 0;

  const handleTestPrompt = async () => {
    if (!prompt.trim()) return;
    setIsTesting(true);
    try {
      const res = await api.post('/ai/admin/test-prompt', { prompt });
      setTestResponse(res.data.response);
      toast.success('تم استلام الرد من الذكاء الاصطناعي');
      mutate();
    } catch (err) {
      toast.error('فشل في الاتصال بنموذج الذكاء الاصطناعي');
    } finally {
      setIsTesting(false);
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    toast.success('تم النسخ إلى الحافظة');
  };

  return (
    <div className="p-6 md:p-10 space-y-10 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="flex flex-col gap-2">
          <h1 className="text-3xl font-black tracking-tight flex items-center gap-3">
            <div className="p-2 bg-primary/10 rounded-2xl text-primary border border-primary/20">
              <FlaskConical size={28} />
            </div>
            {t('aiLab')}
          </h1>
          <p className="text-muted-foreground">تجارب حية لنماذج الذكاء الاصطناعي ومراقبة تاريخ العمليات.</p>
        </div>
        
        <div className="flex items-center gap-3">
          <Badge variant="outline" className="h-10 px-4 rounded-xl border-emerald-200 text-emerald-600 bg-emerald-50 gap-2 font-bold uppercase tracking-wider">
            <Zap size={14} fill="currentColor" /> Gemini 1.5 Flash Online
          </Badge>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
        {/* Prompt Playground */}
        <section className="space-y-6">
          <div className="flex items-center gap-3 px-2">
            <Sparkles size={20} className="text-primary" />
            <h2 className="text-xl font-black italic">مختبر البرومبت السريع</h2>
          </div>
          
          <div className="bg-background rounded-[3rem] border border-border shadow-xl shadow-muted/10 p-8 space-y-6">
            <div className="space-y-4">
              <label className="text-sm font-black text-muted-foreground uppercase tracking-widest px-1">البرومبت (Prompt)</label>
              <textarea 
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="اكتب هنا المحتوى الذي تريد معالجته أو السؤال الذي تريد طرحه..."
                className="w-full h-48 bg-muted/30 rounded-3xl border border-transparent focus:border-primary/50 focus:ring-4 focus:ring-primary/10 transition-all p-6 text-sm font-medium resize-none outline-none"
              />
            </div>
            
            <div className="flex items-center justify-between">
              <div className="text-xs text-muted-foreground font-medium">يتعامل هذا المختبر مع نصوص حتى 5000 حرف</div>
              <Button 
                onClick={handleTestPrompt} 
                disabled={isTesting || !prompt.trim()}
                className="rounded-2xl h-14 px-8 font-black gap-3 shadow-lg shadow-primary/20 transition-all active:scale-95"
              >
                {isTesting ? (
                  <><Cpu className="animate-spin" size={20} /> جاري المعالجة...</>
                ) : (
                  <><Send size={20} /> تنفيذ الآن</>
                )}
              </Button>
            </div>

            <AnimatePresence>
              {testResponse && (
                <motion.div 
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="mt-8 space-y-4"
                >
                  <label className="text-sm font-black text-emerald-600 uppercase tracking-widest px-1 flex items-center gap-2">
                    <Check size={14} /> نتيجة التوليد
                  </label>
                  <div className="bg-emerald-500/5 rounded-3xl border border-emerald-500/20 p-8 relative group">
                    <p className="text-sm leading-relaxed text-emerald-950 font-medium whitespace-pre-wrap">
                      {testResponse}
                    </p>
                    <Button 
                      variant="ghost" 
                      size="icon" 
                      onClick={() => copyToClipboard(testResponse)}
                      className="absolute top-4 left-4 opacity-0 group-hover:opacity-100 transition-opacity bg-white/50"
                    >
                      <Copy size={16} />
                    </Button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </section>

        {/* History / Logs */}
        <section className="space-y-6">
          <div className="flex items-center gap-3 px-2">
            <History size={20} className="text-muted-foreground" />
            <h2 className="text-xl font-black">سجل العمليات الأخير</h2>
          </div>

          <div className="space-y-4">
            {logs?.items.map((log, i) => (
              <motion.div
                key={log.id}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.05 }}
                className="bg-background rounded-3xl border border-border p-6 shadow-sm hover:shadow-md transition-all group"
              >
                <div className="flex items-start justify-between gap-4 mb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-muted flex items-center justify-center">
                      {log.action === 'summarize' ? <BrainCircuit size={18} className="text-primary" /> : <Sparkles size={18} className="text-amber-500" />}
                    </div>
                    <div className="flex flex-col">
                      <span className="text-sm font-black capitalize">{log.action}</span>
                      <span className="text-[11px] text-muted-foreground font-bold">بواسطة: {log.user?.fullName || 'النظام'}</span>
                    </div>
                  </div>
                  <span className="text-[10px] font-black text-muted-foreground uppercase opacity-60">
                    {format(new Date(log.createdAt), 'HH:mm - dd/MM', { locale: ar })}
                  </span>
                </div>
                <div className="space-y-2">
                   <p className="text-[13px] text-muted-foreground line-clamp-1 bg-muted/20 p-2 rounded-lg italic">
                     "{log.prompt.substring(0, 150)}..."
                   </p>
                   <p className="text-sm font-medium line-clamp-2">
                     {log.response.substring(0, 200)}
                   </p>
                </div>
              </motion.div>
            ))}

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex items-center justify-center gap-4 pt-4">
                <Button 
                  variant="outline" 
                  size="icon" 
                  className="rounded-xl"
                  onClick={() => setPage(p => Math.max(1, p - 1))}
                  disabled={page === 1}
                >
                  <ChevronRight size={18} />
                </Button>
                <span className="text-xs font-black">صفحة {page} من {totalPages}</span>
                <Button 
                  variant="outline" size="icon" className="rounded-xl"
                  onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                  disabled={page === totalPages}
                >
                  <ChevronLeft size={18} />
                </Button>
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
