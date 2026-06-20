'use client';

import { NodeViewWrapper, NodeViewProps } from '@tiptap/react';
import { Share2, Youtube, Instagram, Facebook, Link as LinkIcon, Trash2 } from 'lucide-react';
import { useMemo } from 'react';

import { XIcon } from '@/components/ui/XIcon';

const PlatformIcon = ({ platform, size = 20 }: { platform: string; size?: number }) => {
  switch (platform) {
    case 'youtube': return <Youtube className="text-red-500" size={size} />;
    case 'x': 
    case 'twitter': return <XIcon className="text-foreground" size={size} />;
    case 'instagram': return <Instagram className="text-pink-500" size={size} />;
    case 'facebook': return <Facebook className="text-blue-600" size={size} />;
    case 'tiktok': return <Share2 className="text-foreground" size={size} />;
    default: return <Share2 className="text-muted-foreground" size={size} />;
  }
};

export default function SocialEmbedView({ node, deleteNode }: NodeViewProps) {
  const { url, platform } = node.attrs;
  const embedUrl = useMemo(() => {
    if (!url) return '';

    if (platform === 'youtube') {
      const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|\&v=)([^#\&\?]*).*/;
      const match = url.match(regExp);
      const id = (match && match[2] && match[2].length === 11) ? match[2] : null;
      if (id) return `https://www.youtube.com/embed/${id}`;
    } else if (platform === 'instagram') {
      const match = url.match(/instagram.com\/(p|reels|reel)\/([a-zA-Z0-9_-]+)/);
      const id = match ? match[2] : null;
      if (id) return `https://www.instagram.com/p/${id}/embed`;
    } else if (platform === 'facebook') {
      return `https://www.facebook.com/plugins/post.php?href=${encodeURIComponent(url)}&show_text=true&width=500`;
    } else if (platform === 'tiktok') {
      const match = url.match(/tiktok.com\/.*\/video\/(\d+)/);
      const id = match ? match[1] : null;
      if (id) return `https://www.tiktok.com/embed/v2/${id}`;
    }

    return '';
  }, [url, platform]);

  const removeNode = () => {
    if (typeof deleteNode === 'function') {
      deleteNode();
    }
  };

  return (
    <NodeViewWrapper className="social-embed-node my-8">
      <div className="relative group rounded-3xl overflow-hidden bg-card border border-border transition-all hover:border-primary/50 shadow-sm">
        {/* Header Info */}
        <div className="flex items-center gap-3 p-4 bg-muted/50 backdrop-blur-sm border-b border-border">
          <div className="p-2 bg-background rounded-xl border border-border shadow-sm">
            <PlatformIcon platform={platform} size={16} />
          </div>
          <span className="text-xs font-black text-foreground arabic-kerning">
            {(platform === 'twitter' || platform === 'x') ? 'X' : platform} Embed
          </span>
          <div className="flex-grow" />
          <div className="text-[10px] text-muted-foreground font-mono truncate max-w-[200px] hidden sm:block opacity-60 px-3 py-1 bg-background rounded-full border border-border">{url}</div>
          <button 
            type="button"
            onClick={removeNode}
            className="p-2 text-muted-foreground hover:text-red-500 hover:bg-red-500/10 rounded-xl transition-all ml-2 border border-transparent hover:border-red-500/20"
            title="حذف القالب"
          >
            <Trash2 size={18} />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 flex flex-col items-center justify-center">
          {embedUrl ? (
            <div className="w-full relative overflow-hidden rounded-2xl bg-background border border-border shadow-inner" style={{ paddingBottom: platform === 'youtube' ? '56.25%' : (platform === 'tiktok' ? '150%' : '0') }}>
              <iframe
                src={embedUrl}
                className={platform === 'youtube' || platform === 'tiktok' ? 'absolute inset-0 w-full h-full' : 'w-full min-h-[450px] border-0'}
                allowFullScreen
                loading="lazy"
                title={`${platform} embed`}
              />
            </div>
          ) : (
            <div className="w-full p-10 border-2 border-dashed border-border rounded-[2rem] flex flex-col items-center text-center bg-muted/20">
              <div className="p-8 bg-card rounded-3xl shadow-xl border border-border w-full max-w-md animate-in zoom-in-95 duration-300">
                <div className="mx-auto w-16 h-16 bg-muted rounded-2xl flex items-center justify-center mb-6">
                   <PlatformIcon platform={platform} size={32} />
                </div>
                <p className="text-lg font-black text-foreground mb-2">
                  {platform === 'x' || platform === 'twitter' ? 'X Post' : 'رابط سوشيال ميديا'}
                </p>
                <div className="mt-4 px-4 py-3 bg-muted border border-border rounded-xl text-[11px] font-mono text-primary truncate text-left dir-ltr shadow-inner">
                  {url}
                </div>
                <div className="p-4 bg-primary/5 rounded-2xl border border-primary/10 mt-6 overflow-hidden relative">
                   <div className="absolute top-0 right-0 w-24 h-24 bg-primary/5 blur-3xl -mr-12 -mt-12 rounded-full" />
                   <p className="text-xs text-muted-foreground leading-loose font-medium relative z-10">
                    {platform === 'x' || platform === 'twitter' 
                      ? 'هذا المنشور سيظهر بشكل احترافي عند النشر. نظام X يتطلب تحميل نصوص برمجية خارجية لا تعمل داخل المحرر للحفاظ على الأداء.'
                      : 'سيظهر هذا المحتوى بشكل احترافي في النسخة النهائية للمقال.'}
                  </p>
                </div>
                <a 
                  href={url} 
                  target="_blank" 
                  rel="noopener noreferrer" 
                  className="inline-flex items-center gap-2 mt-6 text-xs font-black text-primary hover:underline group"
                >
                  <LinkIcon size={14} className="group-hover:rotate-12 transition-transform" />
                  <span>فتح الرابط الأصلي</span>
                </a>
              </div>
            </div>
          )}
        </div>
        
        <p className="text-[10px] text-muted-foreground/40 text-center pb-4 font-black select-none pointer-events-none arabic-kerning">
          Social Media Component
        </p>
      </div>
    </NodeViewWrapper>

  );
}
