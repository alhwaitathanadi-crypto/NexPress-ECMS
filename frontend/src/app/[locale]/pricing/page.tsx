"use client";

import { motion } from 'framer-motion';
import { 
  Check, 
  ArrowRight, 
  ShieldCheck, 
  Infinity as InfinityIcon,
  Sparkles,
  Search,
  MessageSquare
} from 'lucide-react';
import { useTranslations, useLocale } from 'next-intl';
import React, { useState } from 'react';

import { cn } from '@/lib/utils';
import api from '@/services/api';

const PricingPage = () => {
  const t = useTranslations('Ads'); // Reuse some translations or use Pricing ones
  const locale = useLocale();
  const [loading, setLoading] = useState<string | null>(null);

  const handleSubscribe = async (planType: string) => {
    setLoading(planType);
    try {
      const siteId = localStorage.getItem('currentSiteId') || 'global';
      const { data } = await api.post('/subscriptions/checkout', {
        planType,
        siteId,
      });
      if (data.url) {
        window.location.href = data.url;
      }
    } catch (error) {
      console.error('Checkout failed', error);
    } finally {
      setLoading(null);
    }
  };

  const plans = [
    {
      id: 'FREE',
      name: locale === 'ar' ? 'الباقة المجانية' : 'Free Tier',
      price: '0',
      description: locale === 'ar' ? 'للمتابعين الجدد الراغبين في الاطلاع على الأخبار الأساسية.' : 'For new followers wanting basic news access.',
      features: [
        { text: locale === 'ar' ? 'وصول للمقالات العامة' : 'Public articles access', included: true, special: false },
        { text: locale === 'ar' ? 'إعلانات تجارية' : 'Commercial Ads enabled', included: true, special: false },
        { text: locale === 'ar' ? 'مقالات حصرية (Premium)' : 'Premium Articles', included: false, special: false },
        { text: locale === 'ar' ? 'مساعد الذكاء الاصطناعي' : 'AI Assistant', included: false, special: false },
        { text: locale === 'ar' ? 'تصفح بدون إعلانات' : 'Ad-free experience', included: false, special: false },
      ],
      cta: locale === 'ar' ? 'ابدأ مجاناً' : 'Start Free',
      popular: false,
    },
    {
      id: 'PREMIUM',
      name: locale === 'ar' ? 'باقة بريميوم' : 'Premium Tier',
      price: '9',
      description: locale === 'ar' ? 'لعشاق المعرفة الباحثين عن تجربة غنية وبدون إزعاج.' : 'For knowledge seekers looking for an uninterrupted experience.',
      features: [
        { text: locale === 'ar' ? 'كل مميزات الباقة المجانية' : 'All Free features', included: true, special: false },
        { text: locale === 'ar' ? 'تصفح بدون إعلانات نهائياً' : '100% Ad-free experience', included: true, special: false },
        { text: locale === 'ar' ? 'وصول كامل للمحتوى المميز' : 'Full Premium content access', included: true, special: false },
        { text: locale === 'ar' ? 'مساعد الذكاء الاصطناعي متاح' : 'AI Assistant enabled', included: true, special: false },
        { text: locale === 'ar' ? 'أولوية في التعليقات' : 'Comment priority', included: false, special: false },
      ],
      cta: locale === 'ar' ? 'اشترك الآن' : 'Subscribe Now',
      popular: true,
      color: 'bg-indigo-500',
    },
    {
      id: 'PRO',
      name: locale === 'ar' ? 'باقة المحترفين' : 'Pro Tier',
      price: '29',
      description: locale === 'ar' ? 'للخبراء والمحللين. وصول كامل وشامل لكل أدوات المنصة.' : 'For experts and analysts. Unrestricted access to all tools.',
      features: [
        { text: locale === 'ar' ? 'كل مميزات البريميوم' : 'All Premium features', included: true, special: false },
        { text: locale === 'ar' ? 'أرشيف النشرة البريدية' : 'Newsletter Archive', included: true, special: false },
        { text: locale === 'ar' ? 'وصول مبكر للتحقيقات' : 'Early access to articles', included: true, special: false },
        { text: locale === 'ar' ? 'واجهة برمجية (API Access)' : 'Public API access', included: true, special: false },
        { text: locale === 'ar' ? '7 أيام فترة تجريبية مجانية' : '7-day FREE Trial', included: true, special: true },
      ],
      cta: locale === 'ar' ? 'ابدأ الفترة التجريبية' : 'Start Free Trial',
      popular: false,
      color: 'bg-gradient-to-br from-amber-400 to-orange-600',
    }
  ];

  return (
    <div className="min-h-screen bg-slate-950 text-white selection:bg-indigo-500/30 overflow-hidden relative">
      {/* Background Decor */}
      <div className="absolute top-0 left-1/4 w-[500px] h-[500px] bg-indigo-600/20 blur-[120px] rounded-full -translate-y-1/2" />
      <div className="absolute bottom-0 right-1/4 w-[600px] h-[600px] bg-purple-600/10 blur-[120px] rounded-full translate-y-1/2" />

      <div className="max-w-7xl mx-auto px-6 py-20 relative z-10">
        {/* Header */}
        <div className="text-center mb-20 space-y-4">
          <motion.span 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="inline-block px-4 py-1.5 rounded-full bg-white/5 border border-white/10 text-xs font-black uppercase tracking-widest text-indigo-400"
          >
            {locale === 'ar' ? 'خطط الاشتراك' : 'Pricing Plans'}
          </motion.span>
          <motion.h1 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-5xl md:text-7xl font-black tracking-tight"
          >
            {locale === 'ar' ? 'اختر كيف تكتشف' : 'Choose Your path'}<br />
            <span className="bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
              {locale === 'ar' ? 'عالم المعرفة' : 'to Knowledge'}
            </span>
          </motion.h1>
          <motion.p 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="text-slate-400 max-w-2xl mx-auto text-lg font-medium"
          >
            {locale === 'ar' ? 'انضم إلى آلاف القراء واستمتع بتجربة إخبارية خالية من الضجيج ومدعومة بالذكاء الاصطناعي.' : 'Join thousands of readers and enjoy a noise-free news experience powered by AI.'}
          </motion.p>
        </div>

        {/* Pricing Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 items-stretch">
          {plans.map((plan, i) => (
            <motion.div
              key={plan.id}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className={cn(
                "relative p-8 rounded-[2.5rem] bg-white/5 border border-white/10 backdrop-blur-xl flex flex-col transition-all h-full group hover:bg-white/[0.08]",
                plan.popular ? "ring-2 ring-indigo-500 shadow-2xl shadow-indigo-500/10" : ""
              )}
            >
              {plan.popular && (
                <div className="absolute -top-4 left-1/2 -translate-x-1/2 px-4 py-1 bg-indigo-500 text-[10px] font-black uppercase tracking-widest rounded-full shadow-lg">
                  {locale === 'ar' ? 'الأكثر رواجاً' : 'Most Popular'}
                </div>
              )}

              <div className="mb-8">
                <h3 className="text-xl font-black mb-2 flex items-center gap-2">
                  {plan.name}
                  {plan.id === 'PRO' && <Sparkles size={18} className="text-amber-400 animate-pulse" />}
                </h3>
                <p className="text-sm text-slate-400 font-medium leading-relaxed">{plan.description}</p>
              </div>

              <div className="mb-10 flex items-baseline gap-2">
                <span className="text-5xl font-black">${plan.price}</span>
                <span className="text-slate-400 font-bold">/{locale === 'ar' ? 'شهر' : 'mo'}</span>
              </div>

              <div className="space-y-4 mb-10 flex-1">
                {plan.features.map((feature, idx) => (
                  <div key={idx} className={cn(
                    "flex items-center gap-3 text-sm",
                    feature.included ? "text-slate-200" : "text-slate-500",
                    feature.special ? "p-3 bg-gradient-to-r from-amber-400/10 to-transparent rounded-xl border border-amber-400/20" : ""
                  )}>
                    {feature.included ? (
                      <Check size={18} className={cn("shrink-0", feature.special ? "text-amber-400" : "text-indigo-400")} />
                    ) : (
                      <Check size={18} className="shrink-0 opacity-20" />
                    )}
                    <span className={cn(feature.special ? "font-black text-amber-200" : "font-medium")}>
                      {feature.text}
                    </span>
                  </div>
                ))}
              </div>

              <button
                disabled={loading !== null}
                onClick={() => handleSubscribe(plan.id)}
                className={cn(
                  "w-full py-5 rounded-[1.5rem] font-black transition-all flex items-center justify-center gap-2 group/btn",
                  plan.popular 
                    ? "bg-indigo-500 text-white hover:bg-indigo-600 shadow-xl shadow-indigo-500/20" 
                    : plan.id === 'PRO'
                      ? "bg-gradient-to-r from-amber-400 to-orange-600 text-black hover:opacity-90"
                      : "bg-white/5 border border-white/10 hover:bg-white/10 text-white"
                )}
              >
                {loading === plan.id ? (
                  <div className="w-5 h-5 border-2 border-current border-t-transparent rounded-full animate-spin" />
                ) : (
                  <>
                    <span>{plan.cta}</span>
                    <ArrowRight className={cn(
                      "w-5 h-5 transition-transform group-hover/btn:translate-x-1",
                      locale === 'ar' && "rotate-180 group-hover/btn:-translate-x-1"
                    )} />
                  </>
                )}
              </button>
            </motion.div>
          ))}
        </div>

        {/* FAQ Preview */}
        <div className="mt-40 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {[
            { icon: ShieldCheck, title: locale === 'ar' ? 'أمان تام' : 'Secure Payment', desc: locale === 'ar' ? 'تشفير كامل عبر Stripe' : 'Encrypted with Stripe SSL' },
            { icon: InfinityIcon, title: locale === 'ar' ? 'بلا قيود' : 'No Restrictions', desc: locale === 'ar' ? 'وصول غير محدود لكل الباقات' : 'Full access for active plans' },
            { icon: Search, title: locale === 'ar' ? 'شفافية' : 'Transparent', desc: locale === 'ar' ? 'لا توجد رسوم خفية' : 'No hidden fees or charges' },
            { icon: MessageSquare, title: locale === 'ar' ? 'دعم فني' : 'Priority Support', desc: locale === 'ar' ? 'فريقنا متاح لخدمتك دائمًا' : 'Support for premium members' },
          ].map((item, i) => (
            <div key={i} className="text-center group">
              <div className="w-12 h-12 bg-white/5 rounded-2xl flex items-center justify-center mx-auto mb-4 border border-white/5 group-hover:bg-indigo-500/10 group-hover:border-indigo-500/20 transition-all">
                <item.icon className="text-indigo-400" size={24} />
              </div>
              <h4 className="font-bold mb-1">{item.title}</h4>
              <p className="text-xs text-slate-500 font-medium">{item.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default PricingPage;
