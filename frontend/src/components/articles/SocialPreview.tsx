"use client";

import { X, Heart, MessageCircle, Share2, Repeat2, Bookmark, MoreHorizontal } from 'lucide-react';
import Image from 'next/image';
import { useTranslations } from 'next-intl';


interface SocialPreviewProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  excerpt: string;
  featuredImage?: string;
}

export default function SocialPreview({
  isOpen,
  onClose,
  title,
  excerpt,
  featuredImage,
}: SocialPreviewProps) {
  const t = useTranslations('SocialPreview');
  const domain = "newsdash-ai.com";

  if (!isOpen) return null;

  const imageUrl = featuredImage?.startsWith('http') 
    ? featuredImage 
    : `${process.env.NEXT_PUBLIC_API_URL?.replace('/api', '') || ''}${featuredImage}`;

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/90 backdrop-blur-md">
      <div className="flex flex-col w-full h-full max-w-5xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between mb-6 px-4 py-2 bg-white/5 rounded-2xl border border-white/10 shrink-0">
          <h2 className="text-lg font-bold flex items-center gap-2">
            <Share2 className="text-primary" size={20} />
            {t('title')}
          </h2>
          <button
            onClick={onClose}
            className="p-2 bg-white/5 hover:bg-white/10 rounded-xl transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        {/* Scrollable Preview Grid */}
        <div className="flex-1 overflow-y-auto px-4 pb-8">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 items-start">
            
            {/* X Preview */}
            <div className="space-y-3">
              <span className="text-xs font-bold text-muted-foreground px-2 arabic-kerning">{t('x')}</span>
              <div className="bg-black border border-white/10 rounded-2xl overflow-hidden shadow-2xl font-sans text-white">
                <div className="p-4 flex gap-3">
                  <div className="w-10 h-10 rounded-full bg-white/10 shrink-0" />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-1">
                      <span className="font-bold text-sm">X</span>
                      <span className="text-muted-foreground text-xs">@NewsPulseAI · 1m</span>
                    </div>
                    <p className="text-sm mt-1 mb-3 leading-normal">{title}</p>
                    <div className="rounded-2xl border border-white/10 overflow-hidden bg-[#16181c]">
                      {featuredImage && (
                        <div className="relative w-full aspect-[1.91/1]">
                          <Image src={imageUrl} alt="" fill className="object-cover" />
                        </div>
                      )}
                      <div className="p-3 border-t border-white/10">
                        <p className="text-[11px] text-muted-foreground uppercase">{domain}</p>
                        <p className="text-sm font-medium line-clamp-2 mt-0.5">{title}</p>
                      </div>
                    </div>
                    <div className="flex items-center justify-between mt-3 text-muted-foreground">
                      <MessageCircle size={16} />
                      <Repeat2 size={16} />
                      <Heart size={16} />
                      <Share2 size={16} />
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Facebook Preview */}
            <div className="space-y-3">
              <span className="text-xs font-bold text-muted-foreground px-2 arabic-kerning">{t('facebook')}</span>
              <div className="bg-[#1c1e21] border border-white/5 rounded-xl overflow-hidden shadow-2xl font-sans text-white">
                <div className="p-3 flex items-center gap-2">
                  <div className="w-10 h-10 rounded-full bg-white/10 shrink-0" />
                  <div>
                    <p className="text-sm font-bold">NewsPulse AI</p>
                    <p className="text-[11px] text-muted-foreground">1 min · 🌎</p>
                  </div>
                  <MoreHorizontal className="ml-auto text-muted-foreground" size={20} />
                </div>
                <p className="px-3 pb-3 text-sm leading-relaxed">{excerpt || title}</p>
                <div className="bg-[#242526] border-t border-white/5">
                  {featuredImage && (
                    <div className="relative w-full aspect-[1.91/1]">
                      <Image src={imageUrl} alt="" fill className="object-cover" />
                    </div>
                  )}
                  <div className="p-3">
                    <p className="text-[11px] text-muted-foreground uppercase">{domain}</p>
                    <p className="font-bold text-base mt-0.5">{title}</p>
                    <p className="text-xs text-muted-foreground mt-1 line-clamp-1">{excerpt}</p>
                  </div>
                </div>
                <div className="p-1 px-3 border-t border-white/5 flex gap-1">
                  <button className="flex-1 py-1.5 flex items-center justify-center gap-2 text-xs font-bold hover:bg-white/5 rounded-md text-muted-foreground transition-colors">
                    <Heart size={16} /> {t('like')}
                  </button>
                  <button className="flex-1 py-1.5 flex items-center justify-center gap-2 text-xs font-bold hover:bg-white/5 rounded-md text-muted-foreground transition-colors">
                    <MessageCircle size={16} /> {t('comment')}
                  </button>
                  <button className="flex-1 py-1.5 flex items-center justify-center gap-2 text-xs font-bold hover:bg-white/5 rounded-md text-muted-foreground transition-colors">
                    <Share2 size={16} /> {t('share')}
                  </button>
                </div>
              </div>
            </div>

            {/* Instagram Preview */}
            <div className="space-y-3">
              <span className="text-xs font-bold text-muted-foreground px-2 arabic-kerning">{t('instagram')}</span>
              <div className="bg-black border border-white/10 rounded-2xl overflow-hidden shadow-2xl font-sans text-white max-w-[320px] mx-auto">
                <div className="p-3 flex items-center gap-2">
                  <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-yellow-400 via-red-500 to-purple-600 p-[2px]">
                    <div className="w-full h-full rounded-full bg-black border border-black" />
                  </div>
                  <p className="text-xs font-bold">newspulse_ai</p>
                  <MoreHorizontal className="ml-auto" size={18} />
                </div>
                {featuredImage ? (
                  <div className="relative w-full aspect-square">
                    <Image src={imageUrl} alt="" fill className="object-cover" />
                  </div>
                ) : (
                  <div className="w-full aspect-square bg-white/5 flex items-center justify-center">
                    <Share2 size={40} className="opacity-10" />
                  </div>
                )}
                <div className="p-3">
                  <div className="flex items-center gap-3 mb-3">
                    <Heart size={20} />
                    <MessageCircle size={20} />
                    <Share2 size={20} />
                    <Bookmark className="ml-auto" size={20} />
                  </div>
                  <p className="text-xs">
                    <span className="font-bold mr-2">newspulse_ai</span>
                    <span className="line-clamp-2">{title}</span>
                  </p>
                  <p className="text-[10px] text-muted-foreground mt-2 uppercase">1 MINUTE AGO</p>
                </div>
              </div>
            </div>

          </div>
        </div>
      </div>
    </div>
  );
}
