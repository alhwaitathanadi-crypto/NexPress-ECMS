'use client';

import { Facebook, Instagram, Share2, ExternalLink, LucideIcon } from 'lucide-react';
import { useTranslations } from 'next-intl';
import React, { useState, useEffect } from 'react';

import { XIcon } from '@/components/ui/XIcon';
import { cn } from '@/lib/utils';

interface PlatformData {
  followers: string;
  engagement: string;
  trend: 'up' | 'down';
}

interface SocialStats {
  twitter: PlatformData;
  facebook: PlatformData;
  instagram: PlatformData;
}

interface PlatformConfig extends PlatformData {
  id: string;
  name: string;
  icon: LucideIcon;
  color: string;
  bg: string;
}

const SocialMediaWidget: React.FC = () => {
  const t = useTranslations('Dashboard');
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<SocialStats | null>(null);

  // Simulate independent data fetching from external API
  useEffect(() => {
    const timer = setTimeout(() => {
      setData({
        twitter: { followers: '12.4K', engagement: '+5.2%', trend: 'up' },
        facebook: { followers: '45.8K', engagement: '+1.8%', trend: 'up' },
        instagram: { followers: '28.1K', engagement: '-0.4%', trend: 'down' },
      });
      setLoading(false);
    }, 1500);
    return () => clearTimeout(timer);
  }, []);

  if (loading || !data) {
    return (
      <div className="h-full flex items-center justify-center p-xl">
        <div className="flex flex-col items-center gap-4 animate-pulse">
          <Share2 className="text-primary/20" size={32} />
          <div className="h-2 w-24 bg-muted rounded" />
        </div>
      </div>
    );
  }

  const platforms: PlatformConfig[] = [
    { id: 'twitter', name: 'X', icon: XIcon as LucideIcon, color: 'text-white', bg: 'bg-white/10', ...data.twitter },
    { id: 'facebook', name: 'Facebook', icon: Facebook, color: 'text-blue-600', bg: 'bg-blue-600/10', ...data.facebook },
    { id: 'instagram', name: 'Instagram', icon: Instagram, color: 'text-pink-500', bg: 'bg-pink-500/10', ...data.instagram },
  ];

  return (
    <div className="h-full flex flex-col p-xl pt-0">
      <div className="space-y-3">
        {platforms.map((platform) => (
          <div 
            key={platform.id} 
            className="flex items-center justify-between p-3 rounded-2xl bg-muted/20 border border-border/40 hover:bg-muted/40 transition-all cursor-pointer group"
          >
            <div className="flex items-center gap-3">
              <div className={cn("p-2 rounded-xl", platform.bg, platform.color)}>
                <platform.icon size={18} />
              </div>
              <div>
                <p className="text-xs font-bold">{platform.name}</p>
                <p className="text-[10px] text-muted-foreground font-medium">
                  {platform.followers} {t('units.view') || 'followers'}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <div className={cn(
                "text-[10px] font-black px-2 py-0.5 rounded-full",
                platform.trend === 'up' ? "bg-emerald-500/10 text-emerald-500" : "bg-rose-500/10 text-rose-500"
              )}>
                {platform.engagement}
              </div>
              <ExternalLink size={12} className="text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
            </div>
          </div>
        ))}
      </div>
      
      <div className="mt-auto pt-4 border-t border-border/50 flex items-center justify-between">
        <p className="text-[10px] text-muted-foreground italic">
          {t('comparison') || 'Compared to last month'}
        </p>
        <button className="text-[10px] font-black text-primary hover:underline uppercase tracking-wider">
          {t('viewAll') || 'View All'}
        </button>
      </div>
    </div>
  );
};

export default SocialMediaWidget;
