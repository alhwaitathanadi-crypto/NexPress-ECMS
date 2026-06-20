"use client";

import React, { useState } from 'react';
import { useTranslations } from 'next-intl';
import { 
  LifeBuoy, 
  MessageSquare, 
  Plus, 
  AlertCircle,
  CheckCircle2,
  Clock,
  Loader2,
  BookOpen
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

interface Ticket {
  id: string;
  subject: string;
  description: string;
  status: 'OPEN' | 'IN_PROGRESS' | 'RESOLVED' | 'CLOSED';
  priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  createdAt: string;
  user?: {
    fullName: string;
  };
}

const fetcher = (url: string) => api.get(url).then(res => res.data);

export default function SupportPage() {
  const t = useTranslations('Sidebar');
  const [isCreating, setIsCreating] = useState(false);
  const [subject, setSubject] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState<'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL'>('MEDIUM');

  const { data: ticketsData, error, isLoading, mutate } = useSWR<{ items: Ticket[], total: number }>(
    '/support/tickets?limit=50', 
    fetcher
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!subject || !description) return;
    
    setIsCreating(true);
    try {
      await api.post('/support/tickets', { subject, description, priority });
      toast.success('تم فتح تذكرة الدعم الفني بنجاح');
      setSubject('');
      setDescription('');
      setPriority('MEDIUM');
      mutate();
    } catch (err) {
      toast.error('حدث خطأ أثناء فتح التذكرة');
    } finally {
      setIsCreating(false);
    }
  };

  const getStatusBadge = (status: string) => {
    switch(status) {
      case 'OPEN': return <Badge className="bg-blue-500/10 text-blue-600 border-blue-200">مفتوحة</Badge>;
      case 'IN_PROGRESS': return <Badge className="bg-amber-500/10 text-amber-600 border-amber-200">قيد المعالجة</Badge>;
      case 'RESOLVED': return <Badge className="bg-emerald-500/10 text-emerald-600 border-emerald-200">تم الحل</Badge>;
      case 'CLOSED': return <Badge variant="outline" className="text-muted-foreground">مغلقة</Badge>;
      default: return null;
    }
  };

  const getPriorityColor = (p: string) => {
    switch(p) {
      case 'CRITICAL': return 'text-red-600 font-black';
      case 'HIGH': return 'text-orange-500 font-bold';
      case 'MEDIUM': return 'text-blue-500';
      case 'LOW': return 'text-muted-foreground';
      default: return 'text-foreground';
    }
  };

  return (
    <div className="p-6 md:p-10 space-y-10 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="flex flex-col gap-2">
          <h1 className="text-3xl font-black tracking-tight flex items-center gap-3">
            <div className="p-2 bg-primary/10 rounded-2xl text-primary border border-primary/20">
              <LifeBuoy size={28} />
            </div>
            {t('support')}
          </h1>
          <p className="text-muted-foreground">مركز المساعدة والدعم الفني وإدارة التذاكر.</p>
        </div>
        
        <div className="flex items-center gap-3">
          <Button variant="outline" className="h-12 px-6 rounded-2xl gap-2 font-bold shadow-sm" onClick={() => window.open('https://docs.nexpress.io', '_blank')}>
            <BookOpen size={18} /> وثائق المنصة
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
        
        {/* Create Ticket Form */}
        <section className="xl:col-span-1 space-y-6">
          <div className="flex items-center gap-3 px-2">
            <Plus size={20} className="text-primary" />
            <h2 className="text-xl font-black">فتح تذكرة جديدة</h2>
          </div>
          
          <form onSubmit={handleSubmit} className="bg-background rounded-[3rem] border border-border shadow-xl shadow-muted/10 p-8 space-y-6">
            <div className="space-y-4">
              <label className="text-sm font-black text-muted-foreground uppercase tracking-widest px-1">الموضوع</label>
              <Input 
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="عن ماذا تبحث؟"
                className="h-14 rounded-2xl"
                required
              />
            </div>

            <div className="space-y-4">
              <label className="text-sm font-black text-muted-foreground uppercase tracking-widest px-1">الأهمية</label>
              <div className="grid grid-cols-2 gap-2">
                {(['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'] as const).map(p => (
                  <Button 
                    key={p}
                    type="button"
                    variant={priority === p ? 'default' : 'outline'}
                    onClick={() => setPriority(p)}
                    className={cn("rounded-xl font-bold h-12", priority === p ? "" : getPriorityColor(p))}
                  >
                    {p === 'LOW' && 'منخفضة'}
                    {p === 'MEDIUM' && 'متوسطة'}
                    {p === 'HIGH' && 'عالية'}
                    {p === 'CRITICAL' && 'حرجة'}
                  </Button>
                ))}
              </div>
            </div>
            
            <div className="space-y-4">
              <label className="text-sm font-black text-muted-foreground uppercase tracking-widest px-1">التفاصيل</label>
              <textarea 
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="يرجى وصف المشكلة أو الاستفسار بدقة..."
                className="w-full h-32 bg-background rounded-2xl border border-input focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all p-4 text-sm resize-none outline-none"
                required
              />
            </div>
            
            <Button 
              type="submit" 
              disabled={isCreating || !subject}
              className="w-full rounded-2xl h-14 font-black gap-3 shadow-lg shadow-primary/20 transition-all active:scale-95 text-lg"
            >
              {isCreating ? <Loader2 className="animate-spin" size={20} /> : <MessageSquare size={20} />}
              إرسال التذكرة
            </Button>
          </form>
        </section>

        {/* Tickets List */}
        <section className="xl:col-span-2 space-y-6">
          <div className="flex items-center justify-between px-2">
            <div className="flex items-center gap-3">
              <MessageSquare size={20} className="text-muted-foreground" />
              <h2 className="text-xl font-black">تذاكر الدعم السابقة</h2>
            </div>
            {ticketsData && (
              <Badge variant="outline" className="font-bold">الإجمالي: {ticketsData.total}</Badge>
            )}
          </div>

          <div className="bg-background rounded-[3rem] border border-border shadow-xl shadow-muted/5 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-right">
                <thead>
                  <tr className="bg-muted/30 border-b border-border">
                    <th className="px-8 py-5 font-black text-xs text-muted-foreground uppercase tracking-widest">الموضوع</th>
                    <th className="px-6 py-5 font-black text-xs text-muted-foreground uppercase tracking-widest text-center">الحالة</th>
                    <th className="px-6 py-5 font-black text-xs text-muted-foreground uppercase tracking-widest text-center">الأهمية</th>
                    <th className="px-8 py-5 font-black text-xs text-muted-foreground uppercase tracking-widest text-left">التاريخ</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/50">
                  {isLoading ? (
                     <tr><td colSpan={4} className="px-8 py-20 text-center text-muted-foreground font-bold flex justify-center break-words w-full gap-3"><Loader2 className="animate-spin"/> جاري تحميل التذاكر...</td></tr>
                  ) : !ticketsData?.items.length ? (
                     <tr>
                       <td colSpan={4} className="px-8 py-24 text-center">
                         <div className="mx-auto w-20 h-20 bg-muted/50 rounded-full flex items-center justify-center mb-4">
                           <CheckCircle2 size={40} className="text-muted-foreground/30" />
                         </div>
                         <p className="text-muted-foreground font-bold">لا توجد تذاكر دعم فني في سجلك.</p>
                       </td>
                     </tr>
                  ) : (
                    ticketsData.items.map((ticket, i) => (
                      <motion.tr 
                        key={ticket.id}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: i * 0.05 }}
                        className="hover:bg-muted/10 transition-colors group cursor-pointer"
                      >
                        <td className="px-8 py-5">
                          <div className="space-y-1">
                            <h3 className="text-sm font-bold text-foreground group-hover:text-primary transition-colors">{ticket.subject}</h3>
                            <p className="text-xs text-muted-foreground line-clamp-1 max-w-[250px]">{ticket.description}</p>
                          </div>
                        </td>
                        <td className="px-6 py-5 text-center">
                          {getStatusBadge(ticket.status)}
                        </td>
                        <td className="px-6 py-5 text-center">
                          <span className={cn("text-[10px] font-black uppercase tracking-wider", getPriorityColor(ticket.priority))}>
                            {ticket.priority}
                          </span>
                        </td>
                        <td className="px-8 py-5 text-left">
                          <div className="flex items-center justify-end gap-2 text-xs text-muted-foreground font-medium">
                            <Clock size={12} />
                            {format(new Date(ticket.createdAt), 'dd MMM yyyy', { locale: ar })}
                          </div>
                        </td>
                      </motion.tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
