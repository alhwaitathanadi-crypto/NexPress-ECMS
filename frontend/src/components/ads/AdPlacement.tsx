"use client";

import { motion, AnimatePresence } from 'framer-motion';
import Cookies from 'js-cookie';
import { ExternalLink, X } from 'lucide-react';
import { useLocale } from 'next-intl';
import React, { useState, useEffect } from 'react';

import { STORAGE_KEYS } from '@/constants';
import { cn } from '@/lib/utils';
import api from '@/services/api';

interface AdPlacementProps {
  placement: 'HEADER' | 'SIDEBAR' | 'IN_ARTICLE' | 'FOOTER' | 'BETWEEN_RELATED' | 'STICKY_MOBILE';
  siteId: string;
  className?: string;
}

const BannerRenderer = ({ creative, onClick }: { creative: any; onClick: () => void }) => {
  if (creative.type === 'IMAGE') {
    return (
      <a 
        href={creative.targetUrl} 
        target="_blank" 
        rel="noopener noreferrer" 
        onClick={onClick}
        className="block relative group overflow-hidden rounded-xl border border-border/50 shadow-sm"
      >
        <img src={creative.content} alt={creative.name} className="w-full h-auto object-cover transition-transform duration-700 group-hover:scale-105" />
        <div className="absolute inset-0 bg-black/10 group-hover:bg-transparent transition-colors" />
        <div className="absolute top-2 right-2 p-1.5 bg-black/40 backdrop-blur-md rounded-lg text-white opacity-0 group-hover:opacity-100 transition-all">
          <ExternalLink size={14} />
        </div>
      </a>
    );
  }

  if (creative.type === 'HTML' || creative.type === 'NETWORK') {
    return (
      <div 
        className="ad-safe-container relative overflow-hidden flex justify-center w-full"
        dangerouslySetInnerHTML={{ __html: creative.content }} 
        onClick={onClick}
      />
    );
  }

  return null;
};

export const AdPlacement = ({ placement, siteId, className }: AdPlacementProps) => {
  const [ad, setAd] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [closed, setClosed] = useState(false);
  const [isSubscribed, setIsSubscribed] = useState(false);
  const locale = useLocale();

  // 1. Check for Ad-Free status
  useEffect(() => {
    const userStr = Cookies.get(STORAGE_KEYS.USER);
    if (userStr) {
      try {
        const user = JSON.parse(userStr);
        if (user.subscriptionTier === 'PREMIUM' || user.subscriptionTier === 'PRO') {
          setIsSubscribed(true);
          setLoading(false);
        }
      } catch (e) {
        // Ignore
      }
    }
  }, []);

  // 2. Fetch Ad if not subscribed
  useEffect(() => {
    if (isSubscribed) return;

    const fetchAd = async () => {
      try {
        const res = await api.get(`/ads/delivery/${placement}`);
        if (res.data) setAd(res.data);
      } catch (err) {
        console.error(`Ad fetch failed for ${placement}`, err);
      } finally {
        setLoading(false);
      }
    };
    fetchAd();
  }, [placement, siteId, isSubscribed]);

  const trackClick = async () => {
    if (!ad) return;
    try {
      await api.post(`/ads/track/click/${ad.id}`);
    } catch (err) {
      console.error('Click tracking failed', err);
    }
  };

  if (loading || !ad || closed || isSubscribed) return null;

  const isSticky = placement === 'STICKY_MOBILE';

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, y: isSticky ? 100 : 20 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: isSticky ? 100 : 20 }}
        className={cn(
          "w-full my-8 relative",
          isSticky ? "fixed bottom-0 left-0 right-0 z-[100] bg-background/80 backdrop-blur-xl border-t border-border p-3 md:hidden" : "",
          className
        )}
      >
        <div className="max-w-4xl mx-auto relative group">
          <span className={cn(
            "absolute -top-6 start-0 text-[10px] font-black uppercase tracking-widest text-muted-foreground/40",
            isSticky && "top-0 start-4"
          )}>
            Advertisement • إعلان
          </span>

          {(isSticky || placement === 'HEADER') && (
            <button 
              onClick={() => setClosed(true)}
              className="absolute -top-8 end-0 p-1 hover:text-red-500 transition-colors text-muted-foreground/60"
            >
              <X size={16} />
            </button>
          )}

          <BannerRenderer creative={ad} onClick={trackClick} />
        </div>
      </motion.div>
    </AnimatePresence>
  );
};
