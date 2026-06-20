'use client';

import { 
  Mail, 
  Send
} from 'lucide-react';
import React, { useState } from 'react';
import { toast } from 'react-hot-toast';

import api from '@/services/api';

const NewsletterSubscription: React.FC = () => {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const isRtl = document.dir === 'rtl';

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;

    setLoading(true);
    try {
      await api.post('/newsletters/subscribe', { 
        email,
        siteId: localStorage.getItem('currentSiteId') // Fallback if meta tag is not present
      });
      toast.success(isRtl ? 'تم الاشتراك بنجاح!' : 'Subscribed successfully!');
      setEmail('');
    } catch (error: any) {
      toast.error(error.response?.data?.message || (isRtl ? 'حدث خطأ ما' : 'Something went wrong'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-indigo-600 rounded-3xl p-8 md:p-12 text-white overflow-hidden relative">
      {/* Decorative circles */}
      <div className="absolute -top-10 -right-10 w-40 h-40 bg-white/10 rounded-full blur-3xl" />
      <div className="absolute -bottom-10 -left-10 w-40 h-40 bg-indigo-400/20 rounded-full blur-3xl" />

      <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-8">
        <div className="max-w-md">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-white/10 rounded-full text-xs font-bold mb-4 border border-white/20">
            <Mail className="w-4 h-4" />
            <span>{isRtl ? 'نشرتنا البريدية' : 'OUR NEWSLETTER'}</span>
          </div>
          <h2 className="text-3xl font-bold mb-4">
            {isRtl ? 'ابقَ على اطلاع بأحدث الأخبار' : 'Stay ahead of the curve'}
          </h2>
          <p className="text-indigo-100 text-sm leading-relaxed">
            {isRtl 
              ? 'احصل على موجز أسبوعي مدعوم بالذكاء الاصطناعي لأهم التقارير والمقالات الحصرية مباشرة في بريدك.' 
              : 'Get an AI-powered weekly digest of the most important reports and exclusive articles directly in your inbox.'}
          </p>
        </div>

        <form onSubmit={handleSubscribe} className="w-full md:max-w-sm flex items-center gap-2 p-1.5 bg-white/10 border border-white/20 rounded-2xl backdrop-blur-md">
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder={isRtl ? 'البريد الإلكتروني' : 'Enter your email'}
            className="flex-1 bg-transparent border-none focus:ring-0 text-white placeholder-white/50 text-sm px-4"
            required
          />
          <button
            type="submit"
            disabled={loading}
            className="bg-white text-indigo-600 hover:bg-gray-100 px-6 py-3 rounded-xl font-bold transition-all flex items-center gap-2 disabled:opacity-50"
          >
            {loading ? (
              <div className="w-5 h-5 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin" />
            ) : (
              <>
                <span>{isRtl ? 'اشترك' : 'Subscribe'}</span>
                <Send className={`w-4 h-4 ${isRtl ? 'rotate-180' : ''}`} />
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
};

export default NewsletterSubscription;
