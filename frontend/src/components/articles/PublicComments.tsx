"use client";

import { motion } from 'framer-motion';
import { MessageSquare, Send, Loader2, User, Clock } from 'lucide-react';
import { useTranslations, useLocale } from 'next-intl';
import { useEffect, useState, useCallback } from 'react';

import api from '@/services/api';

interface Comment {
  id: string;
  authorName: string;
  content: string;
  createdAt: string;
  parentId?: string;
  replies?: Comment[];
}

export default function PublicComments({ articleId }: { articleId: string }) {
  const t = useTranslations('Public.comments');
  const locale = useLocale();
  const [comments, setComments] = useState<Comment[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [form, setForm] = useState({ authorName: '', authorEmail: '', content: '' });
  const [replyTo, setReplyTo] = useState<Comment | null>(null);

  const fetchComments = useCallback(() => {
    api.get(`/articles/${articleId}/comments`)
      .then(res => {
        const rawComments = res.data;
        // Build thread structure
        const commentMap: Record<string, Comment> = {};
        const rootComments: Comment[] = [];
        
        rawComments.forEach((c: Comment) => {
          commentMap[c.id] = { ...c, replies: [] };
        });

        rawComments.forEach((c: Comment) => {
          const parent = c.parentId ? commentMap[c.parentId] : undefined;
          const current = commentMap[c.id];
          
          if (parent && current) {
            parent.replies?.push(current);
          } else if (current) {
            rootComments.push(current);
          }
        });

        setComments(rootComments);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [articleId]);

  useEffect(() => { fetchComments(); }, [fetchComments]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await api.post(`/articles/${articleId}/comments`, { 
        ...form, 
        parentId: replyTo?.id 
      });
      setSuccess(true);
      setForm({ authorName: '', authorEmail: '', content: '' });
      setReplyTo(null);
      setTimeout(() => setSuccess(false), 4000);
      fetchComments(); // Refresh list
    } catch {
      // silently fail
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="mt-12 space-y-8" dir={locale === 'ar' ? 'rtl' : 'ltr'}>
      <h2 className="text-2xl font-bold flex items-center gap-2">
        <MessageSquare size={22} className="text-primary" />
        {t('title')} {comments.length > 0 && <span className="text-sm text-muted-foreground font-normal">({comments.length})</span>}
      </h2>

      {/* Comment Form */}
      <div id="comment-form" className="glass-card rounded-2xl p-6 space-y-4 scroll-mt-24">
        <div className="flex items-center justify-between">
          <h3 className="font-bold text-lg">
            {replyTo ? `${t('replyTo')} ${replyTo.authorName}` : t('leaveComment')}
          </h3>
          {replyTo && (
            <button 
              onClick={() => setReplyTo(null)}
              className="text-xs text-red-400 hover:text-red-300 font-bold"
            >
              إلغاء الرد
            </button>
          )}
        </div>
        {success && (
          <div className="p-3 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 rounded-xl text-sm">
            {t('success')}
          </div>
        )}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <input
              required placeholder={t('name')}
              value={form.authorName}
              onChange={e => setForm(f => ({ ...f, authorName: e.target.value }))}
              className="w-full bg-white/5 border border-white/10 rounded-xl py-3 px-4 focus:outline-none focus:border-primary/50 transition-all font-sans"
            />
            <input
              required type="email" placeholder={t('email')}
              value={form.authorEmail}
              onChange={e => setForm(f => ({ ...f, authorEmail: e.target.value }))}
              className="w-full bg-white/5 border border-white/10 rounded-xl py-3 px-4 focus:outline-none focus:border-primary/50 transition-all font-sans"
            />
          </div>
          <textarea
            required rows={4} placeholder={replyTo ? `اكتب ردك على ${replyTo.authorName}...` : t('placeholder')}
            value={form.content}
            onChange={e => setForm(f => ({ ...f, content: e.target.value }))}
            className="w-full bg-white/5 border border-white/10 rounded-xl py-3 px-4 focus:outline-none focus:border-primary/50 transition-all font-sans resize-none"
          />
          <button
            type="submit" disabled={submitting}
            className="flex items-center justify-center gap-2 w-full md:w-auto bg-primary text-primary-foreground px-6 py-3 rounded-xl font-bold hover:shadow-lg hover:shadow-primary/20 transition-all disabled:opacity-50"
          >
            {submitting ? <Loader2 size={18} className="animate-spin" /> : <Send size={18} className={locale === 'en' ? 'rotate-180' : ''} />}
            {replyTo ? t('submitReply') : t('submit')}
          </button>
        </form>
      </div>

      {/* Comments List */}
      {loading ? (
        <div className="text-center py-6"><Loader2 className="animate-spin text-primary mx-auto" size={24} /></div>
      ) : comments.length === 0 ? (
        <p className="text-muted-foreground text-center py-4">{t('noComments')}</p>
      ) : (
        <div className="space-y-4">
          {comments.map((c, i) => (
            <CommentItem 
              key={c.id} 
              comment={c} 
              index={i} 
              locale={locale} 
              onReply={(target) => {
                setReplyTo(target);
                document.getElementById('comment-form')?.scrollIntoView({ behavior: 'smooth' });
              }}
            />
          ))}
        </div>
      )}
    </section>
  );
}

function CommentItem({ comment, index, locale, onReply, depth = 0 }: { comment: Comment; index: number; locale: string; onReply: (c: Comment) => void; depth?: number }) {
  return (
    <div className={`${depth > 0 ? (locale === 'ar' ? 'mr-8 mt-4' : 'ml-8 mt-4') : ''}`}>
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: index * 0.05 }}
        className="glass-card rounded-xl p-5 space-y-3"
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center">
              <User size={14} className="text-primary" />
            </div>
            <span className="font-bold text-sm">{comment.authorName}</span>
          </div>
          <div className="flex items-center gap-4">
            <button 
              onClick={() => onReply(comment)}
              className="text-xs text-primary hover:underline font-bold"
            >
              رد
            </button>
            <span className="flex items-center gap-1 text-xs text-muted-foreground border-l border-white/10 pl-4">
              <Clock size={11} />
              {new Date(comment.createdAt).toLocaleDateString(locale === 'ar' ? 'ar-EG' : 'en-US', { hour: '2-digit', minute: '2-digit' })}
            </span>
          </div>
        </div>
        <p className="text-sm text-gray-300 leading-relaxed">{comment.content}</p>
      </motion.div>
      
      {comment.replies && comment.replies.length > 0 && (
        <div className="space-y-4">
          {comment.replies.map((reply, idx) => (
            <CommentItem 
              key={reply.id} 
              comment={reply} 
              index={idx} 
              locale={locale} 
              onReply={onReply} 
              depth={depth + 1} 
            />
          ))}
        </div>
      )}
    </div>
  );
}
