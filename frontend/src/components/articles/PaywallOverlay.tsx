'use client';

import { Lock } from 'lucide-react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useTranslations } from 'next-intl';
import React from 'react';

interface PaywallOverlayProps {
  siteId: string;
}

const PaywallOverlay: React.FC<PaywallOverlayProps> = ({ siteId }) => {
  const t = useTranslations('articles');
  const { locale } = useParams();
  const isRtl = document.dir === 'rtl';

  return (
    <div className="relative mt-10">
      {/* Fade out effect for the teaser content above it */}
      <div className="absolute -top-40 left-0 right-0 h-40 bg-gradient-to-t from-white dark:from-gray-900 to-transparent pointer-events-none" />
      
      <div className="bg-gray-50 dark:bg-gray-800/50 rounded-3xl p-10 text-center border border-gray-200 dark:border-gray-700 shadow-xl backdrop-blur-sm">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-indigo-100 dark:bg-indigo-900/30 text-indigo-600 mb-6">
          <Lock className="w-8 h-8" />
        </div>
        
        <h2 className="text-2xl font-bold mb-4 text-gray-900 dark:text-white">
          {isRtl ? 'هذا المقال مخصص للمشتركين فقط' : 'This article is for subscribers only'}
        </h2>
        
        <p className="text-gray-600 dark:text-gray-400 mb-8 max-w-md mx-auto">
          {isRtl 
            ? 'اشترك الآن للحصول على وصول غير محدود لجميع المقالات الحصرية والتقارير العميقة.' 
            : 'Subscribe now to get unlimited access to all exclusive articles and deep insights.'}
        </p>
        
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
          <Link
            href={`/${locale}/dashboard/billing`}
            className="px-8 py-4 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-bold transition-all shadow-lg shadow-indigo-500/20"
          >
            {isRtl ? 'عرض خطط الاشتراك' : 'See Pricing Plans'}
          </Link>
          
          <Link
            href={`/${locale}/login`}
            className="px-8 py-4 bg-white dark:bg-gray-700 text-gray-900 dark:text-white border border-gray-200 dark:border-gray-600 rounded-xl font-bold hover:bg-gray-50 dark:hover:bg-gray-600 transition-all"
          >
            {isRtl ? 'تسجيل الدخول' : 'Sign In'}
          </Link>
        </div>
        
        <p className="mt-8 text-xs text-gray-500">
          {isRtl 
            ? 'هل لديك حساب بالفعل؟ سجل دخولك للمتابعة.' 
            : 'Already have an account? Sign in to continue reading.'}
        </p>
      </div>
    </div>
  );
};

export default PaywallOverlay;
