'use client';

import { Check } from 'lucide-react';
import { useTranslations } from 'next-intl';
import React from 'react';
import { toast } from 'react-hot-toast';

import api from '@/services/api';


interface PricingPlan {
  id: string;
  name: string;
  price: string;
  description: string;
  features: string[];
  type: 'FREE' | 'BASIC' | 'PREMIUM';
  recommended?: boolean;
}

const PricingGrid: React.FC = () => {
  const t = useTranslations('billing');
  const isRtl = document.dir === 'rtl';

  const plans: PricingPlan[] = [
    {
      id: 'free',
      type: 'FREE',
      name: isRtl ? 'الخطة المجانية' : 'Starter',
      price: '$9',
      description: isRtl ? 'للصحفيين المستقلين' : 'For independent journalists',
      features: [
        isRtl ? '3 مستخدمين' : '3 Users',
        isRtl ? 'موقع واحد' : '1 Site',
        isRtl ? '500 ميجابايت مساحة تخزين' : '500MB Storage',
        isRtl ? 'تحليل SEO أساسي' : 'Basic SEO Analysis',
      ],
    },
    {
      id: 'pro',
      type: 'BASIC',
      name: isRtl ? 'الخطة الاحترافية' : 'Pro',
      price: '$29',
      description: isRtl ? 'للمؤسسات الإخبارية المتنامية' : 'For growing newsrooms',
      features: [
        isRtl ? '15 مستخدم' : '15 Users',
        isRtl ? '5 مواقع' : '5 Sites',
        isRtl ? '2 جيجابايت مساحة تخزين' : '2GB Storage',
        isRtl ? 'تحليل SEO عميق (AI)' : 'Deep AI SEO Analysis',
        isRtl ? 'نشرة بريدية ذكية' : 'Smart Newsletters',
      ],
      recommended: true,
    },
    {
      id: 'enterprise',
      type: 'PREMIUM',
      name: isRtl ? 'خطة المؤسسات' : 'Enterprise',
      price: '$99',
      description: isRtl ? 'للشبكات الإخبارية الكبرى' : 'For large media networks',
      features: [
        isRtl ? 'عدد غير محدود من المستخدمين' : 'Unlimited Users',
        isRtl ? 'عدد غير محدود من المواقع' : 'Unlimited Sites',
        isRtl ? 'مساحة تخزين غير محدودة' : 'Unlimited Storage',
        isRtl ? 'دعم فني مخصص' : 'Priority Support',
        isRtl ? 'Custom Domains' : 'Custom Domains',
      ],
    },
  ];

  const handleSubscribe = async (planType: string) => {
    try {
      const siteId = localStorage.getItem('currentSiteId');
      const res = await api.post('/subscriptions/checkout', {
        planType,
        siteId,
      });
      if (res.data.url) {
        window.location.href = res.data.url;
      }
    } catch (error) {
      toast.error(isRtl ? 'فشل بدء عملية الدفع' : 'Failed to start checkout');
    }
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-8 py-10">
      {plans.map((plan) => (
        <div
          key={plan.id}
          className={`relative rounded-3xl p-8 transition-all duration-300 hover:scale-105 ${
            plan.recommended
              ? 'bg-gradient-to-br from-indigo-600 to-purple-700 text-white shadow-2xl ring-4 ring-indigo-500/20'
              : 'bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700'
          }`}
        >
          {plan.recommended && (
            <span className="absolute -top-4 left-1/2 -translate-x-1/2 bg-white text-indigo-600 text-xs font-bold px-4 py-1 rounded-full shadow-md uppercase tracking-wider">
              {isRtl ? 'موصى به' : 'Recommended'}
            </span>
          )}

          <div className="mb-8">
            <h3 className={`text-xl font-bold mb-2 ${plan.recommended ? 'text-white' : 'text-gray-900 dark:text-white'}`}>
              {plan.name}
            </h3>
            <div className="flex items-baseline gap-1">
              <span className="text-4xl font-extrabold">{plan.price}</span>
              <span className={`text-sm ${plan.recommended ? 'text-indigo-100' : 'text-gray-500'}`}>
                /{isRtl ? 'شهر' : 'mo'}
              </span>
            </div>
            <p className={`mt-4 text-sm ${plan.recommended ? 'text-indigo-100' : 'text-gray-500'}`}>
              {plan.description}
            </p>
          </div>

          <ul className="space-y-4 mb-10">
            {plan.features.map((feature, idx) => (
              <li key={idx} className="flex items-start gap-3 text-sm">
                <Check className={`w-5 h-5 flex-shrink-0 ${plan.recommended ? 'text-indigo-200' : 'text-indigo-600'}`} />
                <span>{feature}</span>
              </li>
            ))}
          </ul>

          <button
            onClick={() => handleSubscribe(plan.type)}
            className={`w-full py-4 rounded-xl font-bold transition-all ${
              plan.recommended
                ? 'bg-white text-indigo-600 hover:bg-gray-50'
                : 'bg-gray-900 text-white dark:bg-white dark:text-gray-900 hover:opacity-90'
            }`}
          >
            {isRtl ? 'اشترك الآن' : 'Subscribe Now'}
          </button>
        </div>
      ))}
    </div>
  );
};

export default PricingGrid;
