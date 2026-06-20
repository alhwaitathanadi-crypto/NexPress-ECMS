"use client";

import { motion, AnimatePresence } from 'framer-motion';
import { 
  MessageSquare, Send, CheckCircle, Clock, AlertCircle, 
  User, Loader2, ChevronDown, Sparkles, Wand2, Scissors, Hash 
} from 'lucide-react';
import { useTranslations, useLocale } from 'next-intl';
import { useState, useEffect } from 'react';

import api from '@/services/api';
import { workflowService, ArticleComment, ArticleStatus } from '@/services/workflow.service';

interface EditorialSidebarProps {
  articleId: string;
  currentStatus: string;
  onStatusUpdate: (newStatus: ArticleStatus) => void;
  content: string;
  onTagsUpdate?: (tags: string[]) => void;
  onExcerptUpdate?: (excerpt: string) => void;
  onTitleUpdate?: (title: string) => void;
}

export default function EditorialSidebar({ 
  articleId, 
  currentStatus, 
  onStatusUpdate,
  content,
  onTagsUpdate,
  onExcerptUpdate,
  onTitleUpdate
}: EditorialSidebarProps) {
  const t = useTranslations('Articles');
  const locale = useLocale();
  const isRtl = locale === 'ar';

  const [comments, setComments] = useState<ArticleComment[]>([]);
  const [newComment, setNewComment] = useState('');
  const [loading, setLoading] = useState(false);
  const [statusLoading, setStatusLoading] = useState(false);
  const [showStatusMenu, setShowStatusMenu] = useState(false);
  const [aiLoading, setAiLoading] = useState<string | null>(null);

  const [seoAnalysis, setSeoAnalysis] = useState<{ contentGap: string[], suggestions: string[] } | null>(null);

  const handleAISuggestTags = async () => {
    if (!content) return;
    setAiLoading('tags');
    try {
      const res = await api.post('/ai/suggest-tags', { content });
      if (onTagsUpdate) onTagsUpdate(res.data);
    } catch (err) {
      console.error('AI Tags failed', err);
    } finally {
      setAiLoading(null);
    }
  };

  const handleAISummarize = async () => {
    if (!content) return;
    setAiLoading('summary');
    try {
      const res = await api.post('/ai/summarize', { content });
      if (onExcerptUpdate) onExcerptUpdate(res.data.summary);
    } catch (err) {
      console.error('AI Summary failed', err);
    } finally {
      setAiLoading(null);
    }
  };

  const handleFullSEOAnalysis = async () => {
    if (!content) return;
    setAiLoading('seo');
    try {
      const res = await api.post('/articles/seo/analyze', { 
        title: (document.querySelector('textarea[placeholder*="(ادخل عنوانا جذابا للمقال)"]') as HTMLTextAreaElement)?.value || '',
        content,
        focusKeyword: (document.querySelector('input[placeholder*="Focus Keyword"]') as HTMLInputElement)?.value || ''
      });
      setSeoAnalysis(res.data);
    } catch (err) {
      console.error('AI SEO Analysis failed', err);
    } finally {
      setAiLoading(null);
    }
  }

  useEffect(() => {
    if (articleId) fetchComments();
  }, [articleId]);

  const fetchComments = async () => {
    try {
      const data = await workflowService.getComments(articleId);
      setComments(data);
    } catch (err) {
      console.error('Failed to fetch comments', err);
    }
  };

  const handleAddComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newComment.trim()) return;
    setLoading(true);
    try {
      const added = await workflowService.addComment(articleId, { content: newComment });
      setComments(prev => [...prev, added]);
      setNewComment('');
    } catch (err) {
      console.error('Failed to add comment', err);
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async (status: ArticleStatus) => {
    setStatusLoading(true);
    try {
      await workflowService.updateStatus(articleId, status);
      onStatusUpdate(status);
      setShowStatusMenu(false);
    } catch (err) {
      console.error('Failed to update status', err);
    } finally {
      setStatusLoading(false);
    }
  };

  const handleResolve = async (commentId: string) => {
    try {
      await workflowService.resolveComment(articleId, commentId);
      setComments(prev => prev.map(c => c.id === commentId ? { ...c, isResolution: true } : c));
    } catch (err) {
      console.error('Failed to resolve comment', err);
    }
  };

  const statusOptions = [
    { label: isRtl ? 'مسودة' : 'Draft', value: ArticleStatus.DRAFT, color: 'text-gray-400' },
    { label: isRtl ? 'إرسال للمراجعة' : 'Submit for Review', value: ArticleStatus.SUBMITTED, color: 'text-blue-400' },
    { label: isRtl ? 'قيد المراجعة' : 'In Review', value: ArticleStatus.IN_REVIEW, color: 'text-amber-400' },
    { label: isRtl ? 'طلب تعديلات' : 'Request Revision', value: ArticleStatus.REVISION_REQUESTED, color: 'text-orange-400' },
    { label: isRtl ? 'اعتماد للنشر' : 'Approve', value: ArticleStatus.PUBLISHED, color: 'text-green-400' },
  ];

  return (
    <div className="flex flex-col h-full bg-card border-l border-border shadow-2xl glass-card overflow-hidden">
      {/* Header / Status Control */}
      <div className="p-6 border-b border-border bg-muted/30">
        <h3 className="text-sm font-black mb-4 flex items-center gap-2">
          <Clock size={16} className="text-primary" />
          {isRtl ? 'إشراف التحرير' : 'Editorial Workflow'}
        </h3>
        
        <div className="relative">
          <button 
            type="button"
            onClick={() => setShowStatusMenu(!showStatusMenu)}
            disabled={statusLoading}
            className="w-full flex items-center justify-between bg-muted border border-border px-4 py-3 rounded-xl hover:bg-muted/80 transition-all font-bold text-xs"
          >
            <div className="flex items-center gap-2">
              <div className={`w-2 h-2 rounded-full bg-primary animate-pulse`} />
              <span>{currentStatus}</span>
            </div>
            <ChevronDown size={14} className={`transition-transform ${showStatusMenu ? 'rotate-180' : ''}`} />
          </button>

          <AnimatePresence>
            {showStatusMenu && (
              <motion.div 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 10 }}
                className="absolute top-full left-0 right-0 mt-2 bg-card border border-border rounded-xl shadow-2xl z-50 overflow-hidden"
              >
                {statusOptions.map(opt => (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => handleStatusChange(opt.value)}
                    className="w-full text-right px-4 py-3 text-[11px] font-bold hover:bg-primary/10 hover:text-primary transition-all flex items-center justify-between border-b last:border-0 border-border/50"
                  >
                    <span>{opt.label}</span>
                    {currentStatus === opt.value && <CheckCircle size={12} className="text-primary" />}
                  </button>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* AI Assistant Section */}
      <div className="p-6 border-b border-border bg-indigo-500/5">
        <h4 className="text-[10px] font-black uppercase tracking-widest text-indigo-500 flex items-center gap-2 mb-4">
          <Sparkles size={12} />
          {isRtl ? 'المساعد الذكي (Gemini)' : 'AI Assistant'}
        </h4>

        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={handleAISuggestTags}
            disabled={!!aiLoading || !content}
            className="flex flex-col items-center justify-center p-3 rounded-2xl bg-white dark:bg-gray-800 border border-border hover:border-indigo-500/50 hover:shadow-lg transition-all group disabled:opacity-50"
          >
            <div className={`p-2 rounded-xl ${aiLoading === 'tags' ? 'bg-indigo-500 text-white animate-spin' : 'bg-indigo-50 dark:bg-indigo-900/40 text-indigo-500'}`}>
              {aiLoading === 'tags' ? <Loader2 size={16} /> : <Hash size={16} />}
            </div>
            <span className="text-[10px] font-bold mt-2">{isRtl ? 'اقتراح وسوم' : 'Suggest Tags'}</span>
          </button>

          <button
            type="button"
            onClick={handleAISummarize}
            disabled={!!aiLoading || !content}
            className="flex flex-col items-center justify-center p-3 rounded-2xl bg-white dark:bg-gray-800 border border-border hover:border-indigo-500/50 hover:shadow-lg transition-all group disabled:opacity-50"
          >
            <div className={`p-2 rounded-xl ${aiLoading === 'summary' ? 'bg-indigo-500 text-white animate-spin' : 'bg-indigo-50 dark:bg-indigo-900/40 text-indigo-500'}`}>
              {aiLoading === 'summary' ? <Loader2 size={16} /> : <Scissors size={16} />}
            </div>
            <span className="text-[10px] font-bold mt-2">{isRtl ? 'توليد ملخص' : 'Summarize'}</span>
          </button>

          <button
            type="button"
            onClick={handleFullSEOAnalysis}
            disabled={!!aiLoading || !content}
            className="col-span-2 flex items-center justify-center gap-2 p-3 rounded-2xl bg-indigo-500 text-white hover:bg-indigo-600 shadow-lg shadow-indigo-500/20 transition-all group disabled:opacity-50 mt-2"
          >
            {aiLoading === 'seo' ? <Loader2 size={16} className="animate-spin" /> : <Wand2 size={16} />}
            <span className="text-[10px] font-black uppercase tracking-wider">{isRtl ? 'تحليل SEO كامل (AI)' : 'Full SEO Analysis'}</span>
          </button>
        </div>

        {seoAnalysis && (
          <motion.div 
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            className="mt-6 space-y-4 pt-4 border-t border-indigo-500/20"
          >
            {seoAnalysis.contentGap.length > 0 && (
              <div className="space-y-2">
                <p className="text-[10px] font-black text-indigo-500 uppercase flex items-center gap-1">
                  <AlertCircle size={10} /> {isRtl ? 'فجوات في المحتوى' : 'Content Gaps'}
                </p>
                <div className="space-y-1">
                  {seoAnalysis.contentGap.map((gap, i) => (
                    <div key={i} className="text-[10px] p-2 bg-indigo-500/5 rounded-lg border border-indigo-500/10 leading-relaxed">
                      {gap}
                    </div>
                  ))}
                </div>
              </div>
            )}
            
            {seoAnalysis.suggestions.length > 0 && (
              <div className="space-y-2">
                <p className="text-[10px] font-black text-emerald-500 uppercase flex items-center gap-1">
                  <CheckCircle size={10} /> {isRtl ? 'مقترحات ذكية' : 'AI Suggestions'}
                </p>
                <div className="space-y-1">
                  {seoAnalysis.suggestions.map((sug, i) => (
                    <div key={i} className="text-[10px] p-2 bg-emerald-500/5 rounded-lg border border-emerald-500/10 leading-relaxed">
                      {sug}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </motion.div>
        )}
      </div>

      {/* Internal Comments List */}
      <div className="flex-1 overflow-y-auto p-6 space-y-6">
        <h4 className="text-[10px] font-black uppercase tracking-widest text-muted-foreground flex items-center gap-2">
          <MessageSquare size={12} />
          {isRtl ? 'ملاحظات التحرير' : 'Editorial Notes'}
        </h4>

        {comments.length === 0 ? (
          <div className="text-center py-10 opacity-50 flex flex-col items-center gap-2">
            <MessageSquare size={32} strokeWidth={1} />
            <p className="text-[10px]">{isRtl ? 'لا توجد ملاحظات داخلية بعد' : 'No internal notes yet'}</p>
          </div>
        ) : (
          <div className="space-y-4">
            {comments.map(comment => (
              <motion.div 
                key={comment.id}
                initial={{ opacity: 0, x: isRtl ? 10 : -10 }}
                animate={{ opacity: 1, x: 0 }}
                className={`p-3 rounded-2xl border ${comment.isResolution ? 'bg-green-500/5 border-green-500/20' : 'bg-muted/20 border-border/50'} relative group`}
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <div className="w-6 h-6 rounded-full bg-primary/20 flex items-center justify-center text-[10px] font-bold text-primary border border-primary/20">
                      {comment.author?.firstName?.[0] || <User size={10} />}
                    </div>
                    <span className="text-[10px] font-black">{comment.author?.firstName} {comment.author?.lastName}</span>
                  </div>
                  <span className="text-[8px] opacity-50">{new Date(comment.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                </div>
                <p className="text-[11px] leading-relaxed mb-2">{comment.content}</p>
                
                {!comment.isResolution && (
                    <button 
                      onClick={() => handleResolve(comment.id)}
                      className="text-[9px] font-bold text-primary hover:underline opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      {isRtl ? 'تم الحل' : 'Mark as Resolved'}
                    </button>
                )}
                {comment.isResolution && (
                  <div className="flex items-center gap-1 text-[9px] text-green-500 font-bold">
                    <CheckCircle size={10} /> {isRtl ? 'تم الحل' : 'Resolved'}
                  </div>
                )}
              </motion.div>
            ))}
          </div>
        )}
      </div>

      {/* Input Area */}
      <div className="p-6 border-t border-border bg-muted/20">
        <form onSubmit={handleAddComment} className="relative">
          <textarea
            value={newComment}
            onChange={(e) => setNewComment(e.target.value)}
            placeholder={isRtl ? 'أضف ملاحظة للمؤلف أو المحرر...' : 'Add a note...'}
            className="w-full bg-muted border border-border rounded-xl py-3 px-4 pr-12 text-xs font-medium focus:outline-none focus:border-primary/50 transition-all resize-none h-20"
          />
          <button
            type="submit"
            disabled={loading || !newComment.trim()}
            className="absolute bottom-3 left-3 p-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-all disabled:opacity-50"
          >
            {loading ? <Loader2 size={16} className="animate-spin" /> : <Send size={16} className={isRtl ? 'rotate-180' : ''} />}
          </button>
        </form>
      </div>
    </div>
  );
}
