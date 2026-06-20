'use client';

import { 
  ChevronLeft, User, Globe, 
  Facebook, Instagram, Linkedin, Calendar, 
  FileText, Eye, TrendingUp, Layers
} from 'lucide-react';
import { Youtube, Video } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { useState, useEffect } from 'react';

import { XIcon } from '@/components/ui/XIcon';
import { cn } from '@/lib/utils';
import api from '@/services/api';

interface Author {
  id: string;
  name: string;
  bio: string | null;
  image: string | null;
  twitter?: string;
  facebook?: string;
  instagram?: string;
  linkedin?: string;
  tiktok?: string;
  youtube?: string;
  website?: string;
  createdAt: string;
}

interface Article {
  id: string;
  title: string;
  featuredImage: string | null;
  category?: { id: string; name: string; color: string };
  createdAt: string;
  views: number;
}


export default function AuthorProfilePage() {
  const { id, locale } = useParams();
  const router = useRouter();
  const common = useTranslations('Common');
  
  const [author, setAuthor] = useState<Author | null>(null);
  const [articles, setArticles] = useState<Article[]>([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    totalArticles: 0,
    totalViews: 0,
    avgViews: 0
  });

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [authorRes, articlesRes] = await Promise.all([
          api.get(`/authors/${id}`),
          api.get(`/articles?authorId=${id}&limit=100`)
        ]);
        
        setAuthor(authorRes.data);
        const articleList = articlesRes.data.items || articlesRes.data;
        setArticles(articleList);
        
        const totalViews = articleList.reduce((acc: number, curr: Article) => acc + (curr.views || 0), 0);
        setStats({
          totalArticles: articleList.length,
          totalViews: totalViews,
          avgViews: articleList.length > 0 ? Math.round(totalViews / articleList.length) : 0
        });
      } catch (error) {
        console.error('Error fetching author data:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [id]);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-4">
        <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin" />
        <p className="text-muted-foreground font-bold animate-pulse">{common('loading')}</p>
      </div>
    );
  }

  if (!author) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-center space-y-6">
        <div className="p-6 bg-red-500/10 rounded-full text-red-500">
          <User size={48} />
        </div>
        <div>
          <h2 className="text-2xl font-black text-white mb-2">الكاتب غير موجود</h2>
          <p className="text-muted-foreground">ربما تم حذف بيانات الكاتب أو الرابط غير صحيح.</p>
        </div>
        <button 
          onClick={() => router.back()}
          className="flex items-center gap-2 bg-white/5 hover:bg-white/10 px-6 py-3 rounded-2xl border border-white/10 transition-all font-bold"
        >
          <ChevronLeft size={20} />
          العودة للخلف
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      {/* Header & Back Button */}
      <div className="flex items-center justify-between">
        <Link 
          href={`/${locale}/dashboard/authors`}
          className="flex items-center gap-2 text-muted-foreground hover:text-white transition-all group px-4 py-2 rounded-xl hover:bg-white/5"
        >
          <ChevronLeft size={20} className="group-hover:-translate-x-1 transition-transform" />
          <span className="font-bold">العودة لقائمة الكتاب</span>
        </Link>
      </div>

      {/* Author Profile Card */}
      <div className="relative overflow-hidden group">
        <div className="absolute -top-24 -left-24 w-64 h-64 bg-primary/20 rounded-full blur-[100px] opacity-20 pointer-events-none" />
        <div className="absolute -bottom-24 -right-24 w-64 h-64 bg-indigo-500/20 rounded-full blur-[100px] opacity-20 pointer-events-none" />

        <div className="glass-card p-8 md:p-12 rounded-[3rem] border border-white/10 shadow-2xl relative z-10">
          <div className="flex flex-col md:flex-row gap-8 items-start">
            {/* Avatar Section */}
            <div className="relative shrink-0">
              <div className="w-32 h-32 md:w-48 md:h-48 rounded-[2.5rem] overflow-hidden border-4 border-white/10 shadow-2xl group-hover:scale-105 transition-transform duration-500 ring-4 ring-primary/20">
                {author.image ? (
                  <Image src={author.image} alt={author.name} width={192} height={192} className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full bg-gradient-to-br from-primary to-indigo-600 flex items-center justify-center text-white text-5xl font-black">
                    {author.name.charAt(0)}
                  </div>
                )}
              </div>
              <div className="absolute -bottom-2 -right-2 bg-emerald-500 w-8 h-8 rounded-full border-4 border-card z-20 flex items-center justify-center" title="Active Author">
                 <div className="w-2 h-2 bg-white rounded-full animate-pulse" />
              </div>
            </div>

            {/* Info Section */}
            <div className="flex-grow space-y-6 w-full">
              <div className="space-y-4">
                 <div className="flex flex-col md:flex-row md:items-center gap-3 justify-start">
                    <h1 className="text-4xl md:text-5xl font-black text-white leading-tight">{author.name}</h1>
                    <span className="w-fit px-3 py-1 bg-primary/10 text-primary text-[10px] font-black rounded-lg border border-primary/20 uppercase tracking-widest">PRO AUTHOR</span>
                 </div>
                 <div className="relative w-full overflow-hidden">
                   <p className="text-lg text-muted-foreground font-medium w-full leading-relaxed italic border-r-4 border-primary/20 pr-6 py-2 whitespace-pre-wrap">
                     {author.bio || 'لا يوجد وصف متاح لهذا الكاتب حالياً.'}
                   </p>
                 </div>
              </div>

               <div className="flex flex-wrap items-center gap-4 justify-start pt-6 border-t border-white/5 w-full">
                {author.twitter && (
                  <a href={author.twitter} title="X" target="_blank" className="p-3 bg-white/5 hover:bg-primary/20 text-muted-foreground hover:text-primary rounded-2xl border border-white/5 hover:border-primary/30 transition-all">
                    <XIcon size={20} />
                  </a>
                )}
                {author.facebook && (
                  <a href={author.facebook} title="Facebook" target="_blank" className="p-3 bg-white/5 hover:bg-blue-500/20 text-muted-foreground hover:text-blue-500 rounded-2xl border border-white/5 hover:border-blue-500/30 transition-all">
                    <Facebook size={20} />
                  </a>
                )}
                {author.instagram && (
                  <a href={author.instagram} title="Instagram" target="_blank" className="p-3 bg-white/5 hover:bg-pink-500/20 text-muted-foreground hover:text-pink-500 rounded-2xl border border-white/5 hover:border-pink-500/30 transition-all">
                    <Instagram size={20} />
                  </a>
                )}
                {author.linkedin && (
                  <a href={author.linkedin} title="LinkedIn" target="_blank" className="p-3 bg-white/5 hover:bg-blue-600/20 text-muted-foreground hover:text-blue-600 rounded-2xl border border-white/5 hover:border-blue-600/30 transition-all">
                    <Linkedin size={20} />
                  </a>
                )}
                {author.tiktok && (
                  <a href={author.tiktok} title="TikTok" target="_blank" className="p-3 bg-white/5 hover:bg-white/10 text-muted-foreground hover:text-white rounded-2xl border border-white/5 hover:border-white/20 transition-all">
                    <Video size={20} />
                  </a>
                )}
                {author.youtube && (
                  <a href={author.youtube} title="YouTube" target="_blank" className="p-3 bg-white/5 hover:bg-red-500/20 text-muted-foreground hover:text-red-500 rounded-2xl border border-white/5 hover:border-red-500/30 transition-all">
                    <Youtube size={20} />
                  </a>
                )}
                {author.website && (
                  <a href={author.website} title="Website" target="_blank" className="p-3 bg-white/5 hover:bg-primary/20 text-muted-foreground hover:text-primary rounded-2xl border border-white/5 hover:border-primary/30 transition-all">
                    <Globe size={20} />
                  </a>
                )}
                <div className="w-px h-8 bg-white/10 mx-2" />
                <div className="flex items-center gap-2 text-muted-foreground bg-white/5 px-4 py-2 rounded-2xl border border-white/5">
                   <Calendar size={16} className="text-primary" />
                   <span className="text-xs font-bold">عضو منذ {new Date(author.createdAt).getFullYear()}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Link 
          href={`/${locale}/dashboard/articles?authorId=${id}`}
          className="glass-card p-8 rounded-[2rem] border border-white/5 flex items-center justify-between group hover:border-primary/50 transition-all hover:bg-primary/5 cursor-pointer"
        >
          <div className="space-y-1">
            <p className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">إجمالي المقالات</p>
            <h3 className="text-3xl font-black text-white">{stats.totalArticles}</h3>
          </div>
          <div className="p-4 rounded-2xl transition-transform group-hover:scale-110 bg-primary/10 text-primary">
            <FileText size={24} />
          </div>
        </Link>

        {[
          { label: 'إجمالي المشاهدات', value: stats.totalViews.toLocaleString(), icon: Eye, color: 'text-emerald-500', bg: 'bg-emerald-500/10' },
          { label: 'متوسط الأداء', value: stats.avgViews, icon: TrendingUp, color: 'text-amber-500', bg: 'bg-amber-500/10' },
        ].map((item, i) => (
          <div key={i} className="glass-card p-8 rounded-[2rem] border border-white/5 flex items-center justify-between group hover:border-white/10 transition-all">
            <div className="space-y-1">
              <p className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">{item.label}</p>
              <h3 className="text-3xl font-black text-white">{item.value}</h3>
            </div>
            <div className={cn("p-4 rounded-2xl transition-transform group-hover:scale-110", item.bg, item.color)}>
              <item.icon size={24} />
            </div>
          </div>
        ))}
      </div>

      {/* Articles Section */}
      <div className="space-y-6">
        <div className="flex items-center justify-between px-4">
          <div className="flex items-center gap-3">
             <div className="p-2 bg-primary/20 rounded-lg text-primary"><Layers size={20} /></div>
             <h2 className="text-2xl font-black text-white">مقالات الكاتب ({articles.length})</h2>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {articles.length > 0 ? (
            articles.map((article) => (
              <Link 
                key={article.id} 
                href={`/dashboard/articles/${article.id}`}
                target="_blank"
                rel="noopener noreferrer"
                className="glass-card p-6 rounded-[2rem] border border-white/10 hover:border-primary/30 transition-all group flex gap-6"
              >
                <div className="w-32 h-32 md:w-40 md:h-40 shrink-0 rounded-2xl overflow-hidden border border-white/5">
                  {article.featuredImage ? (
                    <Image src={article.featuredImage} alt={article.title} width={160} height={160} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" />
                  ) : (
                    <div className="w-full h-full bg-muted flex items-center justify-center text-muted-foreground">
                      <FileText size={32} />
                    </div>
                  )}
                </div>
                <div className="flex flex-col justify-between py-1 flex-grow text-right">
                  <div className="space-y-2">
                    <div className="flex items-center gap-2 justify-end mb-1">
                       <span className="px-2 py-0.5 rounded-lg bg-white/5 border border-white/10 text-[10px] font-bold text-muted-foreground">
                         {article.category?.name || 'غير مصنف'}
                       </span>
                    </div>
                    <h3 className="text-lg font-black text-white leading-snug group-hover:text-primary transition-colors line-clamp-2">
                      {article.title}
                    </h3>
                  </div>
                  
                  <div className="flex items-center gap-4 text-[10px] font-bold text-muted-foreground justify-end">
                     <span className="flex items-center gap-1"><Clock size={12} /> {new Date(article.createdAt).toLocaleDateString('ar-EG')}</span>
                     <span className="flex items-center gap-1"><Eye size={12} /> {article.views.toLocaleString()}</span>
                  </div>
                </div>
              </Link>
            ))
          ) : (
            <div className="col-span-full p-20 glass-card rounded-[3rem] border border-dashed border-white/10 text-center space-y-4">
               <FileText size={48} className="mx-auto text-muted-foreground opacity-20" />
               <p className="text-muted-foreground font-bold">لا توجد مقالات منشورة لهذا الكاتب بعد.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

const Clock = ({ size, className }: { size?: number, className?: string }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width={size || 24} height={size || 24} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>
  </svg>
);
