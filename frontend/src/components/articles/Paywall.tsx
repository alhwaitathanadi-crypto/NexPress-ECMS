'use client';

import { motion } from 'framer-motion';
import { Lock, Zap, CheckCircle2, ArrowRight } from 'lucide-react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useTranslations } from 'next-intl';

interface PaywallProps {
  articleTitle: string;
}

export default function Paywall({ articleTitle }: PaywallProps) {
  const t = useTranslations('Paywall');
  const params = useParams();
  const locale = params?.locale as string;

  return (
    <div className="relative mt-12 p-1 bg-gradient-to-b from-indigo-500/20 to-purple-600/20 rounded-[2.5rem] overflow-hidden group">
      {/* Animated Glow Background */}
      <div className="absolute inset-0 bg-gradient-to-r from-indigo-500/10 via-purple-500/10 to-pink-500/10 blur-3xl opacity-50 animate-pulse" />
      
      <div className="relative bg-slate-900/80 backdrop-blur-3xl border border-white/10 p-10 md:p-16 rounded-[2.4rem] text-center">
        <motion.div 
          initial={{ scale: 0.8, opacity: 0 }}
          whileInView={{ scale: 1, opacity: 1 }}
          className="bg-indigo-500 w-20 h-20 rounded-3xl flex items-center justify-center mx-auto mb-8 shadow-2xl shadow-indigo-500/40 rotate-12 group-hover:rotate-0 transition-transform duration-500"
        >
          <Lock className="w-10 h-10 text-white" />
        </motion.div>

        <h2 className="text-3xl md:text-4xl font-black mb-4 tracking-tight leading-tight">
          {t('title') || 'هذا المحتوى مخصص للمشتركين فقط'}
        </h2>
        
        <p className="text-lg text-slate-400 mb-10 max-w-2xl mx-auto font-medium">
          {t('description') || `أنت تقرأ نسخة محدودة من "${articleTitle}". اشترك الآن للوصول الكامل إلى كافة التحقيقات الحصرية والتقارير المعمقة.`}
        </p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-12 max-w-3xl mx-auto">
          {[
            { icon: <Zap size={18} />, text: 'وصول كامل لجميع المقالات' },
            { icon: <CheckCircle2 size={18} />, text: 'تجربة بدون إعلانات' },
            { icon: <CheckCircle2 size={18} />, text: 'تنبيهات حصرية للأخبار' }
          ].map((feature, i) => (
            <div key={i} className="flex items-center gap-3 px-5 py-3 bg-white/5 border border-white/5 rounded-2xl text-xs font-bold text-slate-300">
              <span className="text-indigo-400">{feature.icon}</span>
              {feature.text}
            </div>
          ))}
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
          <Link 
            href={`/${locale}/pricing`}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-3 bg-indigo-500 hover:bg-indigo-600 px-10 py-5 rounded-[1.5rem] font-black transition-all shadow-xl shadow-indigo-500/20 hover:scale-105 active:scale-95 group/btn"
          >
            <span>{t('subscribeNow') || 'اشترك الآن'}</span>
            <ArrowRight className={`w-5 h-5 transition-transform group-hover/btn:translate-x-1 ${locale === 'ar' ? 'rotate-180 group-hover/btn:-translate-x-1' : ''}`} />
          </Link>
          
          <Link 
            href={`/${locale}/login`}
            className="w-full sm:w-auto px-10 py-5 rounded-[1.5rem] bg-white/5 border border-white/10 hover:bg-white/10 font-bold transition-all text-sm"
          >
            {t('login') || 'تسجيل الدخول'}
          </Link>
        </div>

        <p className="mt-8 text-xs text-slate-500 font-bold flex items-center justify-center gap-2">
          <Zap size={14} className="text-amber-500" />
          ابدأ رحلتك المعرفية اليوم بأقل من 1$ يومياً
        </p>
      </div>
    </div>
  );
}
