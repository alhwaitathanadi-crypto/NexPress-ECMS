"use client";

import { motion, AnimatePresence } from 'framer-motion';
import { MessageSquare, Send, Trash2, Loader2, User } from 'lucide-react';
import { useState, useEffect, useCallback } from 'react';

import { useAuth } from '@/context/AuthContext';
import api from '@/services/api';

interface CommentType {
  id: string;
  content: string;
  createdAt: string;
  author: {
    id: string;
    fullName: string;
    role: string;
  };
}

export default function CommentsSection({ articleId }: { articleId: string }) {
  const { user } = useAuth();
  const [comments, setComments] = useState<CommentType[]>([]);
  const [newComment, setNewComment] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const fetchComments = useCallback(async () => {
    try {
      const { data } = await api.get(`/articles/${articleId}/comments`);
      setComments(data);
    } catch (err) {
      console.error('Failed to fetch comments', err);
    } finally {
      setLoading(false);
    }
  }, [articleId]);

  useEffect(() => {
    fetchComments();
  }, [fetchComments]);

  const handlePostComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newComment.trim() || !user) return;
    
    setSubmitting(true);
    try {
      await api.post(`/articles/${articleId}/comments`, { content: newComment });
      setNewComment('');
      fetchComments(); // Refresh list to get real ID and formatted date
    } catch (err) {
      console.error('Failed to post comment', err);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (commentId: string) => {
    if (!window.confirm('هل أنت متأكد من حذف هذا التعليق؟')) return;
    
    try {
      await api.delete(`/articles/${articleId}/comments/${commentId}`);
      setComments(prev => prev.filter(c => c.id !== commentId));
    } catch (err) {
      console.error('Failed to delete comment', err);
    }
  };

  return (
    <div className="glass-card rounded-2xl p-6 md:p-8 mt-8 text-right">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
          <MessageSquare className="text-primary" size={20} />
        </div>
        <h3 className="text-2xl font-bold">المناقشات والتعليقات</h3>
        <span className="bg-white/10 text-xs font-bold px-2.5 py-1 rounded-full">{comments.length}</span>
      </div>

      {/* Comment Input */}
      {user ? (
        <form onSubmit={handlePostComment} className="mb-10 relative">
          <textarea
            value={newComment}
            onChange={(e) => setNewComment(e.target.value)}
            placeholder="أضف تعليقاً أو ملاحظة للزملاء..."
            className="w-full bg-white/5 border border-white/10 rounded-xl py-4 pr-4 pl-14 focus:outline-none focus:border-primary/50 focus:bg-white/10 transition-all resize-none font-sans min-h-[100px]"
            disabled={submitting}
          />
          <div className="absolute left-3 bottom-3">
            <button
              type="submit"
              disabled={!newComment.trim() || submitting}
              className="w-10 h-10 rounded-lg bg-primary hover:bg-primary/90 text-primary-foreground flex items-center justify-center transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {submitting ? <Loader2 size={18} className="animate-spin" /> : <Send size={18} className="translate-x-[-2px] translate-y-[1px]" />}
            </button>
          </div>
        </form>
      ) : (
        <div className="bg-white/5 border border-white/10 rounded-xl py-6 text-center text-muted-foreground mb-10 text-sm">
          يجب تسجيل الدخول لإضافة تعليقات
        </div>
      )}

      {/* Comments List */}
      <div className="space-y-6">
        {loading ? (
          <div className="flex justify-center py-8">
            <Loader2 className="animate-spin text-primary" size={32} />
          </div>
        ) : comments.length === 0 ? (
          <p className="text-center text-muted-foreground text-sm py-4">لا توجد تعليقات بعد. كن أول من يشارك برأيه!</p>
        ) : (
          <AnimatePresence>
            {comments.map((comment) => {
              const role = user?.role;
              const roleName = typeof role === 'string' ? role : role?.name;
              const isAdmin = roleName === 'ADMIN' || roleName === 'CHIEF_EDITOR';
              const canDelete = isAdmin || comment.author.id === user?.id;

              return (
                <motion.div
                  key={comment.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  className="flex gap-4 group"
                >
                  {/* Avatar */}
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary/20 to-purple-500/20 border border-white/10 flex items-center justify-center shrink-0 overflow-hidden">
                    <User size={18} className="text-primary/70" />
                  </div>

                  {/* Content Bubble */}
                  <div className="flex-1 space-y-2">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-sm text-foreground/90">{comment.author.fullName}</span>
                        {comment.author.role === 'ADMIN' && <span className="text-[9px] bg-red-500/20 text-red-400 px-1.5 py-0.5 rounded uppercase font-bold tracking-wider">Admin</span>}
                        {comment.author.role === 'CHIEF_EDITOR' && <span className="text-[9px] bg-amber-500/20 text-amber-400 px-1.5 py-0.5 rounded uppercase font-bold tracking-wider">Chief</span>}
                      </div>
                      <span className="text-[11px] text-muted-foreground">
                        {new Date(comment.createdAt).toLocaleString('ar-EG', { 
                          month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' 
                        })}
                      </span>
                    </div>

                    <div className="bg-white/5 border border-white/10 rounded-2xl rounded-tr-sm p-4 text-sm leading-relaxed text-foreground/80 relative">
                      {comment.content}

                      {/* Actions */}
                      {canDelete && (
                        <div className="absolute left-2 -bottom-2 opacity-0 group-hover:opacity-100 transition-opacity">
                          <button
                            onClick={() => handleDelete(comment.id)}
                            className="p-1.5 bg-[#0f172a] border border-white/10 rounded-lg text-muted-foreground hover:text-red-400 hover:bg-red-500/10 transition-colors shadow-lg"
                            title="حذف التعليق"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        )}
      </div>
    </div>
  );
}
