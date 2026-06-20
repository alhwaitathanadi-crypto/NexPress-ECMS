"use client";

import { X, Smartphone, Monitor, Eye } from 'lucide-react';
import Image from 'next/image';
import { useTranslations, useLocale } from 'next-intl';
import { useState } from 'react';

interface ArticlePreviewProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  content: string;
  featuredImage?: string;
  authorName?: string;
  categoryName?: string;
}

export default function ArticlePreview({
  isOpen,
  onClose,
  title,
  content,
  subtitle,
  featuredImage,
  authorName,
  categoryName
}: ArticlePreviewProps) {
  const [device, setDevice] = useState<'desktop' | 'mobile'>('desktop');
  const locale = useLocale();
  const t = useTranslations('Articles');

  if (!isOpen) return null;

  // Calculate read time (approx 200 words per minute)
  const wordsPerMinute = 200;
  const noOfWords = content ? content.replace(/<[^>]*>/g, '').split(/\s+/).length : 0;
  const minutes = Math.max(1, Math.ceil(noOfWords / wordsPerMinute));

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/90 backdrop-blur-md">
      <div className="flex flex-col w-full h-full max-w-6xl">
        {/* Header */}
        <div className="flex items-center justify-between mb-4 px-4 py-2 bg-white/5 rounded-2xl border border-white/10">
          <div className="flex items-center gap-4">
            <h2 className="text-lg font-bold flex items-center gap-2">
              <Eye className="text-primary" size={20} />
              {t('preview.title')}
            </h2>
            <div className="flex items-center bg-black/40 p-1 rounded-xl border border-white/5">
              <button
                onClick={() => setDevice('desktop')}
                className={`p-1.5 rounded-lg transition-all ${device === 'desktop' ? 'bg-primary text-white shadow-lg shadow-primary/20' : 'text-muted-foreground hover:text-white'}`}
              >
                <Monitor size={18} />
              </button>
              <button
                onClick={() => setDevice('mobile')}
                className={`p-1.5 rounded-lg transition-all ${device === 'mobile' ? 'bg-primary text-white shadow-lg shadow-primary/20' : 'text-muted-foreground hover:text-white'}`}
              >
                <Smartphone size={18} />
              </button>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 bg-white/5 hover:bg-white/10 rounded-xl transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        {/* Preview Area */}
        <div className="flex-1 flex items-center justify-center overflow-hidden relative">
          <div 
            className={`bg-white text-slate-900 transition-all duration-500 overflow-y-auto ${
              device === 'desktop' 
                ? 'w-full h-full rounded-2xl' 
                : 'w-[375px] h-[667px] rounded-[3rem] border-[8px] border-slate-800 shadow-2xl relative'
            }`}
            dir={locale === 'ar' ? 'rtl' : 'ltr'}
          >
            {/* Mobile Notch simulation */}
            {device === 'mobile' && (
              <div className="absolute top-0 left-1/2 -translate-x-1/2 w-40 h-6 bg-slate-800 rounded-b-2xl z-20" />
            )}

            <div className={`p-8 ${device === 'mobile' ? 'pt-12' : 'max-w-3xl mx-auto'}`}>
              {categoryName && (
                <span className="text-primary font-bold text-sm uppercase tracking-wider mb-2 block">
                  {categoryName}
                </span>
              )}
              <h1 className={`${device === 'mobile' ? 'text-2xl' : 'text-4xl'} font-extrabold mb-2 leading-tight`}>
                {title || t('preview.titlePlaceholder')}
              </h1>
              {subtitle && (
                <h2 className={`${device === 'mobile' ? 'text-lg' : 'text-xl'} font-medium text-slate-500 mb-6 leading-relaxed`}>
                  {subtitle}
                </h2>
              )}
              
              <div className="flex items-center gap-3 mb-8 border-b border-slate-100 pb-8 text-slate-500 text-sm">
                <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center font-bold text-primary">
                  {authorName?.[0] || 'A'}
                </div>
                <div>
                  <p className="font-bold text-slate-900">{authorName || (locale === 'ar' ? 'مسؤول' : 'Admin')}</p>
                  <p className="flex items-center gap-1.5">
                    {new Date().toLocaleDateString(locale === 'ar' ? 'ar-EG' : 'en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                    <span>•</span>
                    {t('preview.readTime', { minutes })}
                  </p>
                </div>
              </div>

              {featuredImage && (
                <div className="relative w-full aspect-video mb-8">
                  <Image 
                    src={featuredImage.startsWith('http') ? featuredImage : `${process.env.NEXT_PUBLIC_API_URL?.replace('/api', '') || ''}${featuredImage}`} 
                    alt={title}
                    fill
                    className="rounded-2xl object-cover"
                  />
                </div>
              )}

              <div 
                className={`prose prose-slate max-w-none text-slate-700 leading-relaxed font-serif ${locale === 'ar' ? 'text-right' : 'text-left'}`}
                dangerouslySetInnerHTML={{ __html: content || `<p>${t('preview.emptyPreview')}</p>` }}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
