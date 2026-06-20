"use client";

import { Link as LinkIcon, Copy } from 'lucide-react';
import { useState, useEffect } from 'react';

import api from '@/services/api';

interface Suggestion {
  id: string;
  title: string;
  slug: string;
}

export default function LinkSuggestions({ categoryId, tags, content }: { categoryId?: string, tags?: string, content?: string }) {
  const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchSuggestions = async () => {
      if (!content && !categoryId && !tags) return;
      setLoading(true);
      try {
        const res = await api.post('/articles/seo/suggest-links', {
          content: content || tags || '',
          siteId: (window as any).siteId // Fallback if not globally available
        });
        setSuggestions(res.data || []);
      } catch (err) {
        console.error('Failed to fetch suggestions', err);
      } finally {
        setLoading(false);
      }
    };

    const timer = setTimeout(fetchSuggestions, 1500);
    return () => clearTimeout(timer);
  }, [categoryId, tags, content]);

  const copyLink = (slug: string) => {
    const url = `${window.location.origin}/articles/${slug}`;
    navigator.clipboard.writeText(url);
  };

  if (suggestions.length === 0 && !loading) {
    return (
      <div className="text-[10px] text-muted-foreground bg-white/5 p-4 rounded-xl border border-dashed border-white/10">
        اكتب بعض الكلمات المفتاحية أو اختر تصنيفاً للحصول على اقتراحات روابط داخلية...
      </div>
    );
  }

  return (
    <div className="space-y-2">
      {suggestions.map((item) => (
        <div 
          key={item.id} 
          className="group flex items-center justify-between p-2 rounded-lg bg-white/5 border border-transparent hover:border-primary/30 transition-all"
        >
          <div className="flex items-center gap-2 overflow-hidden">
            <LinkIcon size={12} className="text-primary shrink-0" />
            <span className="text-[11px] font-medium truncate">{item.title}</span>
          </div>
          <button 
            onClick={() => copyLink(item.slug)}
            className="p-1 hover:bg-primary/20 rounded text-primary transition-colors opacity-0 group-hover:opacity-100"
            title="نسخ الرابط"
          >
            <Copy size={12} />
          </button>
        </div>
      ))}
      {loading && (
        <div className="flex justify-center p-2">
          <div className="w-4 h-4 border-2 border-primary border-t-transparent rounded-full animate-spin" />
        </div>
      )}
    </div>
  );
}
