"use client";

import { useTranslations } from 'next-intl';
import { motion } from 'framer-motion';
import { Search, BookOpen, TrendingUp } from 'lucide-react';

export default function ViewerHomePage() {
  const t = useTranslations('Viewer');

  return (
    <div className="max-w-7xl mx-auto px-4 py-12 space-y-12">
      <section className="text-center space-y-4">
        <motion.h1 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-5xl font-black tracking-tight text-gradient"
        >
          {t('welcome')}
        </motion.h1>
        <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
          {t('subtitle')}
        </p>
      </section>

      <section className="grid md:grid-cols-3 gap-8">
        <div className="glass-card p-6 rounded-3xl space-y-4 hover:border-primary/50 transition-colors">
          <div className="p-3 bg-primary/10 rounded-2xl w-fit text-primary">
            <Search size={24} />
          </div>
          <h3 className="text-xl font-bold">{t('searchTitle')}</h3>
          <p className="text-muted-foreground">{t('searchDesc')}</p>
        </div>
        <div className="glass-card p-6 rounded-3xl space-y-4 hover:border-primary/50 transition-colors">
          <div className="p-3 bg-indigo-500/10 rounded-2xl w-fit text-indigo-500">
            <BookOpen size={24} />
          </div>
          <h3 className="text-xl font-bold">{t('readTitle')}</h3>
          <p className="text-muted-foreground">{t('readDesc')}</p>
        </div>
        <div className="glass-card p-6 rounded-3xl space-y-4 hover:border-primary/50 transition-colors">
          <div className="p-3 bg-emerald-500/10 rounded-2xl w-fit text-emerald-500">
            <TrendingUp size={24} />
          </div>
          <h3 className="text-xl font-bold">{t('trendingTitle')}</h3>
          <p className="text-muted-foreground">{t('trendingDesc')}</p>
        </div>
      </section>
    </div>
  );
}
