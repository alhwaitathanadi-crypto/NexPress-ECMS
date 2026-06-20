"use client";

import React, { useState, useEffect, useCallback } from 'react';
import { useTranslations } from 'next-intl';
import { 
  MessageSquare, 
  CheckCircle2, 
  XCircle, 
  AlertTriangle, 
  Trash2, 
  ExternalLink,
  Search,
  Filter,
  MoreVertical,
  ChevronLeft,
  ChevronRight,
  Loader2,
  User as UserIcon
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

// Types (Ideally move to types file)
type CommentStatus = 'PENDING' | 'APPROVED' | 'REJECTED' | 'SPAM';

interface Comment {
  id: string;
  content: string;
  status: CommentStatus;
  createdAt: string;
  author: {
    id: string;
    fullName: string;
    email: string;
    avatarUrl?: string;
  };
  article: {
    id: string;
    title: string;
  };
}

interface ApiResponse {
  items: Comment[];
  total: number;
}

const fetcher = (url: string) => api.get(url).then(res => res.data);

export default function CommentsPage() {
  const t = useTranslations('Sidebar');
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState<string>('');
  const [search, setSearch] = useState('');
  const limit = 10;

  // SWR for data fetching
  const { data, error, mutate, isLoading } = useSWR<ApiResponse>(
    `/admin/comments?page=${page}&limit=${limit}${status ? `&status=${status}` : ''}`,
    fetcher
  );

  const totalPages = data ? Math.ceil(data.total / limit) : 0;

  const handleUpdateStatus = async (id: string, newStatus: CommentStatus) => {
    try {
      await api.patch(`/admin/comments/${id}/status`, { status: newStatus });
      toast.success('تم تحديث حالة التعليق بنجاح');
      mutate(); // Optimistic UI could be added here
    } catch (err) {
      toast.error('فشل في تحديث حالة التعليق');
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('هل أنت متأكد من حذف هذا التعليق نهائياً؟')) return;
    try {
      await api.delete(`/articles/any/comments/${id}`); // Adjust backend route if needed
      toast.success('تم حذف التعليق');
      mutate();
    } catch (err) {
      toast.error('فشل في حذف التعليق');
    }
  };

  const getStatusBadge = (status: CommentStatus) => {
    switch (status) {
      case 'APPROVED': 
        return <Badge className="bg-emerald-500/10 text-emerald-600 hover:bg-emerald-500/20 border-emerald-200/50 gap-1.5"><CheckCircle2 size={12}/> {t('commentStatus.APPROVED')}</Badge>;
      case 'PENDING': 
        return <Badge variant="outline" className="text-amber-600 border-amber-200 bg-amber-50/50 gap-1.5"><Loader2 size={12} className="animate-spin"/> {t('commentStatus.PENDING')}</Badge>;
      case 'REJECTED': 
        return <Badge variant="destructive" className="bg-red-500/10 text-red-600 hover:bg-red-500/20 border-red-200/50 gap-1.5"><XCircle size={12}/> {t('commentStatus.REJECTED')}</Badge>;
      case 'SPAM': 
        return <Badge variant="secondary" className="gap-1.5"><AlertTriangle size={12}/> {t('commentStatus.SPAM')}</Badge>;
    }
  };

  return (
    <div className="p-6 md:p-10 space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="flex flex-col gap-2">
          <h1 className="text-3xl font-black tracking-tight">{t('comments')}</h1>
          <p className="text-muted-foreground">مراجعة وإدارة كافة تعليقات الزوار على الموقع.</p>
        </div>
        
        <div className="flex items-center gap-3">
          <Button variant="outline" className="rounded-2xl gap-2 h-11 px-5 font-bold shadow-sm">
            <Filter size={18} />
            <span>تصفية متقدمة</span>
          </Button>
        </div>
      </div>

      {/* Filters Bar */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 bg-muted/30 p-4 rounded-[2.5rem] border border-border shadow-sm">
        <div className="relative md:col-span-2">
          <Search className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground" size={18} />
          <Input 
            placeholder="البحث في محتوى التعليقات..." 
            className="pr-11 h-12 bg-background border-none rounded-2xl shadow-sm"
          />
        </div>
        
        <select 
          value={status} 
          onChange={(e) => { setStatus(e.target.value); setPage(1); }}
          className="h-12 bg-background rounded-2xl border-none shadow-sm px-4 text-sm font-medium focus:ring-2 focus:ring-primary outline-none"
        >
          <option value="">جميع الحالات</option>
          <option value="PENDING">قيد المراجعة</option>
          <option value="APPROVED">منشور</option>
          <option value="REJECTED">مرفوض</option>
          <option value="SPAM">مزعج (Spam)</option>
        </select>
      </div>

      <div className="bg-background rounded-[3rem] border border-border shadow-xl shadow-muted/20 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-right">
            <thead>
              <tr className="bg-muted/50 border-b border-border">
                <th className="px-8 py-6 font-black text-sm text-muted-foreground">المعلق</th>
                <th className="px-8 py-6 font-black text-sm text-muted-foreground">التعليق</th>
                <th className="px-8 py-6 font-black text-sm text-muted-foreground">المقال</th>
                <th className="px-8 py-6 font-black text-sm text-muted-foreground">الحالة</th>
                <th className="px-8 py-6 font-black text-sm text-muted-foreground text-left">الإجراءات</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/50">
              {isLoading ? (
                Array.from({ length: 5 }).map((_, i) => (
                  <tr key={i} className="animate-pulse">
                    <td colSpan={5} className="px-8 py-10 text-center text-muted-foreground">جاري التحميل...</td>
                  </tr>
                ))
              ) : data?.items?.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-8 py-24 text-center">
                    <div className="flex flex-col items-center gap-4 text-muted-foreground">
                      <MessageSquare size={48} className="opacity-20" />
                      <p className="font-bold">لا يوجد تعليقات تتوافق مع البحث</p>
                    </div>
                  </td>
                </tr>
              ) : (
                <AnimatePresence mode="popLayout">
                  {data?.items.map((comment) => (
                    <motion.tr 
                      key={comment.id}
                      layout
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="group hover:bg-muted/30 transition-colors"
                    >
                      <td className="px-8 py-6">
                        <div className="flex items-center gap-4">
                          <div className="w-10 h-10 rounded-2xl bg-primary/10 flex items-center justify-center text-primary font-bold">
                            {comment.author.fullName.charAt(0)}
                          </div>
                          <div className="flex flex-col">
                            <span className="font-bold text-base">{comment.author.fullName}</span>
                            <span className="text-sm text-muted-foreground">{comment.author.email}</span>
                          </div>
                        </div>
                      </td>
                      <td className="px-8 py-6 max-w-md">
                        <p className="text-sm leading-relaxed line-clamp-2" title={comment.content}>
                          {comment.content}
                        </p>
                        <span className="text-[10px] uppercase font-black text-muted-foreground/50 mt-2 block">
                          {format(new Date(comment.createdAt), 'dd MMMM yyyy HH:mm', { locale: ar })}
                        </span>
                      </td>
                      <td className="px-8 py-6">
                        <div className="flex flex-col gap-1 max-w-[200px]">
                          <span className="text-sm font-bold truncate">{comment.article.title}</span>
                          <button className="text-primary text-[11px] font-black flex items-center gap-1 hover:underline">
                            <ExternalLink size={10} /> مشاهدة المقال
                          </button>
                        </div>
                      </td>
                      <td className="px-8 py-6">
                        {getStatusBadge(comment.status)}
                      </td>
                      <td className="px-8 py-6">
                        <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                          {comment.status !== 'APPROVED' && (
                            <Button 
                              size="icon" 
                              variant="ghost" 
                              className="w-9 h-9 rounded-xl text-emerald-600 hover:bg-emerald-50 hover:text-emerald-700"
                              onClick={() => handleUpdateStatus(comment.id, 'APPROVED')}
                            >
                              <CheckCircle2 size={18} />
                            </Button>
                          )}
                          {comment.status === 'PENDING' && (
                            <Button 
                              size="icon" 
                              variant="ghost" 
                              className="w-9 h-9 rounded-xl text-amber-600 hover:bg-amber-50 hover:text-amber-700"
                              onClick={() => handleUpdateStatus(comment.id, 'REJECTED')}
                            >
                              <XCircle size={18} />
                            </Button>
                          )}
                          <Button 
                            size="icon" 
                            variant="ghost" 
                            className="w-9 h-9 rounded-xl text-muted-foreground hover:bg-muted hover:text-foreground"
                            onClick={() => handleUpdateStatus(comment.id, 'SPAM')}
                          >
                            <AlertTriangle size={18} />
                          </Button>
                          <Button 
                            size="icon" 
                            variant="ghost" 
                            className="w-9 h-9 rounded-xl text-red-500 hover:bg-red-50 hover:text-red-700"
                            onClick={() => handleDelete(comment.id)}
                          >
                            <Trash2 size={18} />
                          </Button>
                        </div>
                      </td>
                    </motion.tr>
                  ))}
                </AnimatePresence>
              )
              }
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="px-8 py-6 bg-muted/20 border-t border-border flex flex-col md:flex-row items-center justify-between gap-6">
            <span className="text-sm text-muted-foreground font-medium">
              عرض {data?.items.length} من أصل {data?.total} تعليق
            </span>
            <div className="flex items-center gap-4">
              <Button 
                variant="outline" 
                size="icon" 
                className="rounded-xl w-10 h-10 border-border"
                onClick={() => setPage(prev => Math.max(1, prev - 1))}
                disabled={page === 1}
              >
                <ChevronRight size={18} />
              </Button>
              <div className="flex items-center gap-1.5">
                {[...Array(totalPages)].map((_, i) => (
                  <Button
                    key={i}
                    variant={page === i + 1 ? 'default' : 'ghost'}
                    className={cn(
                      "w-10 h-10 rounded-xl font-bold transition-all",
                      page === i + 1 ? "shadow-lg shadow-primary/20" : ""
                    )}
                    onClick={() => setPage(i + 1)}
                  >
                    {i + 1}
                  </Button>
                ))}
              </div>
              <Button 
                variant="outline" 
                size="icon" 
                className="rounded-xl w-10 h-10 border-border"
                onClick={() => setPage(prev => Math.min(totalPages, prev + 1))}
                disabled={page === totalPages}
              >
                <ChevronLeft size={18} />
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
