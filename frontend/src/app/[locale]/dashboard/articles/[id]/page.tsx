"use client";

import { 
  ArrowRight, 
  Clock, 
  User,
  Eye,
  Edit3,
  Trash2,
  Loader2,
  Check,
  XCircle,
  History,
  ChevronLeft
} from 'lucide-react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { useCallback, useEffect, useState } from 'react';

import ArticleTasks from '@/components/articles/ArticleTasks';
import CommentsSection from '@/components/articles/CommentsSection';
import RevisionsPanel from '@/components/articles/RevisionsPanel';
import { useAuth } from '@/context/AuthContext';
import api from '@/services/api';

interface Article {
  id: string;
  title: string;
  content: string;
  status: string;
  views: number;
  createdAt: string;
  author?: {
    id: string;
    fullName: string;
  };
  featuredImage?: string;
}

export default function ArticleDetailPage() {
  const { id } = useParams();
  const router = useRouter();
  const { user } = useAuth();
  const [article, setArticle] = useState<Article | null>(null);
  const [loading, setLoading] = useState(true);
  const [isRevisionsOpen, setIsRevisionsOpen] = useState(false);

  const fetchArticle = useCallback(async () => {
    try {
      const response = await api.get(`/articles/${id}`);
      setArticle(response.data);
      // Increment view count
      api.post(`/articles/${id}/view`).catch(e => console.error('Failed to increment views', e));
    } catch (err) {
      console.error('Failed to fetch article', err);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    if (id) fetchArticle();
  }, [id, fetchArticle]);

  const handleDelete = async () => {
    if (window.confirm('هل أنت متأكد من حذف هذا المقال؟')) {
      try {
        await api.delete(`/articles/${id}`);
        router.push('/dashboard/articles');
      } catch (err) {
        console.error('Failed to delete article', err);
        alert('فشل حذف المقال. يرجى المحاولة مرة أخرى.');
      }
    }
  };

  const handleStatusChange = async (newStatus: string) => {
    try {
      await api.patch(`/articles/${id}/status`, { status: newStatus });
      setArticle(prev => prev ? { ...prev, status: newStatus } : null);
    } catch (err) {
      console.error('Failed to change status', err);
      alert('فشل تحديث حالة المقال.');
    }
  };

  if (loading) {
    return (
      <div className="h-96 flex items-center justify-center">
        <Loader2 className="animate-spin text-primary" size={40} />
      </div>
    );
  }

  if (!article) {
    return (
      <div className="text-center py-20">
        <h2 className="text-2xl font-bold mb-4">المقال غير موجود</h2>
        <Link href="/dashboard/articles" className="text-primary hover:underline flex items-center justify-center gap-2">
          <ArrowRight size={18} />
          العودة للمقالات
        </Link>
      </div>
    );
  }

  const role = user?.role;
  const roleName = typeof role === 'string' ? role : role?.name;

  const canEdit = roleName === 'ADMIN' || roleName === 'CHIEF_EDITOR' || roleName === 'EDITOR' || user?.id === article.author?.id;
  const canDelete = roleName === 'ADMIN' || roleName === 'CHIEF_EDITOR' || roleName === 'EDITOR';
  const canFactCheck = roleName === 'FACT_CHECKER' && article.status === 'PENDING_REVIEW';
  const canApprove = (roleName === 'EDITOR' || roleName === 'CHIEF_EDITOR' || roleName === 'ADMIN') && (article.status === 'PENDING_REVIEW' || article.status === 'APPROVED');

  return (
    <div className="space-y-8 max-w-7xl mx-auto text-right">
      <div className="flex items-center justify-between">
        <button 
          onClick={() => router.back()}
          className="flex items-center gap-2 text-muted-foreground hover:text-white transition-all group"
        >
          <ChevronLeft size={20} className="group-hover:-translate-x-1 transition-transform" />
          <span>العودة</span>
        </button>

        <div className="flex flex-wrap items-center gap-3">
          {canFactCheck && (
            <>
              <button 
                onClick={() => handleStatusChange('APPROVED')}
                className="flex items-center gap-2 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-500 px-4 py-2 rounded-xl border border-emerald-500/20 transition-all font-bold hover:-translate-y-0.5"
              >
                <Check size={18} />
                <span>حقائق معتمدة</span>
              </button>
              <button 
                onClick={() => handleStatusChange('REJECTED')}
                className="flex items-center gap-2 bg-amber-500/10 hover:bg-amber-500/20 text-amber-500 px-4 py-2 rounded-xl border border-amber-500/20 transition-all font-bold hover:-translate-y-0.5"
              >
                <XCircle size={18} />
                <span>يطلب مراجعة</span>
              </button>
            </>
          )}
          {canApprove && (
            <button 
              onClick={() => handleStatusChange('PUBLISHED')}
              className="flex items-center gap-2 bg-primary/10 hover:bg-primary/20 text-primary px-4 py-2 rounded-xl border border-primary/20 transition-all font-bold hover:-translate-y-0.5"
            >
              <Check size={18} />
              <span>نشر المقال</span>
            </button>
          )}
          {canEdit && (
            <Link 
              href={`/dashboard/articles/${id}/edit`}
              className="flex items-center gap-2 bg-white/5 hover:bg-white/10 px-4 py-2 rounded-xl border border-white/10 transition-all font-bold"
            >
              <Edit3 size={18} />
              <span>تعديل</span>
            </Link>
          )}
          {canEdit && (
            <button 
              onClick={() => setIsRevisionsOpen(true)}
              className="flex items-center gap-2 bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-400 px-4 py-2 rounded-xl border border-indigo-500/20 transition-all font-bold"
            >
              <History size={18} />
              <span>سجل التعديلات</span>
            </button>
          )}
          {canDelete && (
            <button 
              onClick={handleDelete}
              className="flex items-center gap-2 bg-red-500/10 hover:bg-red-500/20 text-red-500 px-4 py-2 rounded-xl border border-red-500/20 transition-all font-bold"
            >
              <Trash2 size={18} />
              <span>حذف</span>
            </button>
          )}
        </div>
      </div>

      <div className="space-y-4">
        <div className="flex items-center gap-3 text-sm text-muted-foreground">
          <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold border ${getStatusStyles(article.status)}`}>
            {article.status === 'PUBLISHED' ? 'منشور' : 
             article.status === 'DRAFT' ? 'مسودة' : 
             article.status === 'PENDING_REVIEW' ? 'قيد المراجعة' :
             article.status === 'APPROVED' ? 'معتمد' : 
             article.status === 'REJECTED' ? 'مرفوض' : article.status}
          </span>
          <span className="flex items-center gap-1"><Clock size={14} /> {new Date(article.createdAt).toLocaleDateString('ar-EG')}</span>
          <span className="flex items-center gap-1"><User size={14} /> <Link href={`/dashboard/authors/${article.author?.id}`} className="hover:text-primary transition-colors">{article.author?.fullName}</Link></span>
          <span className="flex items-center gap-1"><Eye size={14} /> {article.views.toLocaleString()}</span>
        </div>
        <h1 className="text-4xl md:text-5xl lg:text-7xl font-black leading-tight text-white arabic-kerning">{article.title}</h1>
      </div>

      <div className="glass-card p-8 md:p-16 rounded-[2.5rem] border border-white/5 border-t-white/10 shadow-2xl relative overflow-hidden group">
        <div className="absolute inset-0 bg-gradient-to-b from-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-1000" />
        <div 
          className="prose prose-invert prose-lg md:prose-xl max-w-none leading-relaxed font-sans relative z-10 article-content-view"
          dangerouslySetInnerHTML={{ __html: article.content }}
        />
      </div>

      {/* Linked Tasks Section */}
      <ArticleTasks articleId={id as string} />

      {/* Discussion & Comments Section */}
      <CommentsSection articleId={id as string} />

      {/* Revisions History Panel */}
      <RevisionsPanel 
        articleId={id as string} 
        isOpen={isRevisionsOpen} 
        onClose={() => setIsRevisionsOpen(false)} 
        onRestoreSuccess={() => {
          fetchArticle(); // reload article when an old version is restored
        }}
      />
      
      <style dangerouslySetInnerHTML={{ __html: `
        .article-content-view img {
          border-radius: 2rem;
          margin: 3rem auto;
          box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.5);
          border: 1px solid rgba(255, 255, 255, 0.1);
          max-width: 100%;
        }
        .article-content-view blockquote {
          border-right: 4px solid var(--primary);
          border-left: none;
          padding: 2rem 3rem;
          margin: 4rem 0;
          background: rgba(255, 255, 255, 0.03);
          font-style: italic;
          font-size: 1.5rem;
          line-height: 1.6;
          border-radius: 0 2rem 2rem 0;
          color: #cbd5e1;
        }
        .article-content-view h1, .article-content-view h2, .article-content-view h3 {
          color: white;
          font-weight: 900;
          margin-top: 3rem;
          margin-bottom: 1.5rem;
        }
        .article-content-view p {
          margin-bottom: 2rem;
          color: #e2e8f0;
          font-size: 1.25rem;
        }
        .article-content-view a {
          color: #38bdf8;
          text-decoration: underline;
          text-underline-offset: 4px;
        }
        .article-content-view ul, .article-content-view ol {
          margin: 2rem 0;
          padding-right: 2rem;
        }
        .article-content-view li {
          margin-bottom: 1rem;
          color: #e2e8f0;
        }
      ` }} />
    </div>
  );
}

function getStatusStyles(status: string) {
  switch (status) {
    case 'PUBLISHED': return 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20';
    case 'APPROVED': return 'bg-teal-500/10 text-teal-500 border-teal-500/20';
    case 'DRAFT': return 'bg-blue-500/10 text-blue-500 border-blue-500/20';
    case 'PENDING_REVIEW': return 'bg-amber-500/10 text-amber-500 border-amber-500/20';
    case 'REJECTED': return 'bg-red-500/10 text-red-500 border-red-500/20';
    default: return 'bg-slate-500/10 text-slate-500 border-slate-500/20';
  }
}
