'use client';

import axios from 'axios';
import {
  Download, Globe, Loader2, AlertCircle,
  CheckCircle, ArrowRight, FileText, LayoutGrid,
  Image as ImageIcon
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useLocale } from 'next-intl';
import { useState } from 'react';

import api from '@/services/api';

export default function WordPressImporter() {
  const locale = useLocale();
  const router = useRouter();

  const [wpUrl, setWpUrl] = useState('');
  const [limit, setLimit] = useState(10);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState<{ count: number; articles: { id: string; title: string }[] } | null>(null);

  const handleImport = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setResult(null);

    try {
      const res = await api.post('/articles/import/wordpress', { wpUrl, limit });
      setResult(res.data);
    } catch (err: unknown) {
      if (axios.isAxiosError(err)) {
        setError(err.response?.data?.message || 'فشل عملية الاستيراد. تأكد من أن الموقع يدعم WP REST API');
      } else {
        setError('An unexpected error occurred');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={`max-w-5xl mx-auto space-y-8 ${locale === 'ar' ? 'text-right' : 'text-left'}`} dir={locale === 'ar' ? 'rtl' : 'ltr'}>
      <header className="space-y-2">
        <h1 className="text-3xl font-bold font-sans flex items-center gap-3">
          <Download className="text-primary" size={32} />
          <span>استيراد من ووردبريس</span>
        </h1>
        <p className="text-gray-400">انقل مقالاتك من موقع ووردبريس القديم إلى لوحة التحكم الجديدة والذكية</p>
      </header>

      <div className="glass-card p-8 rounded-3xl border border-white/10 space-y-8 shadow-2xl">
        {!result ? (
          <form onSubmit={handleImport} className="space-y-6">
            <div className="space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-bold text-gray-300">رابط موقع ووردبريس</label>
                <div className="relative">
                  <input 
                    type="url" 
                    required
                    placeholder="https://example.wordpress.com"
                    value={wpUrl}
                    onChange={(e) => setWpUrl(e.target.value)}
                    className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 px-12 focus:outline-none focus:border-primary/50 focus:bg-white/10 transition-all font-sans"
                  />
                  <Globe className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" size={20} />
                </div>
                <p className="text-[10px] text-muted-foreground italic mr-2">ملاحظة: يجب أن يكون الموقع متاحاً للعموم ويدعم REST API</p>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-bold text-gray-300">عدد المقالات المطلوب استيرادها</label>
                <select 
                  value={limit}
                  onChange={(e) => setLimit(Number(e.target.value))}
                  className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 px-4 focus:outline-none focus:border-primary/50 transition-all font-sans appearance-none cursor-pointer"
                >
                  <option value={5} className="bg-gray-900">أحدث 5 مقالات</option>
                  <option value={10} className="bg-gray-900">أحدث 10 مقالات</option>
                  <option value={20} className="bg-gray-900">أحدث 20 مقالة</option>
                  <option value={50} className="bg-gray-900">أحدث 50 مقالة</option>
                </select>
              </div>
            </div>

            {error && (
              <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-2xl text-red-500 text-sm flex items-center gap-3">
                <AlertCircle size={20} />
                <span>{error}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={loading || !wpUrl}
              className="w-full bg-primary text-primary-foreground font-bold py-4 rounded-2xl flex items-center justify-center gap-3 hover:shadow-xl hover:scale-[1.01] transition-all disabled:opacity-50"
            >
              {loading ? <Loader2 className="animate-spin" size={24} /> : <Download size={24} />}
              <span className="text-lg">ابدأ الاستيراد الآن</span>
            </button>
          </form>
        ) : (
          <div className="space-y-6 animate-in zoom-in-95 duration-500 text-center">
            <div className="mx-auto w-20 h-20 rounded-full bg-emerald-500/10 flex items-center justify-center text-emerald-500 mb-4 scale-125">
              <CheckCircle size={48} />
            </div>
            <div className="space-y-2">
              <h2 className="text-2xl font-bold">تم الاستيراد بنجاح!</h2>
              <p className="text-gray-400">تم استيراد <span className="text-emerald-400 font-bold">{result.count}</span> مقالات كمسودات</p>
            </div>

            <div className="max-h-[300px] overflow-y-auto space-y-2 bg-white/5 rounded-2xl p-4 border border-white/5 custom-scrollbar">
              {result.articles.map((art) => (
                <div key={art.id} className="flex items-center justify-between p-3 bg-white/5 rounded-xl border border-transparent hover:border-emerald-500/30 transition-all">
                  <span className="text-sm font-medium truncate ml-4">{art.title}</span>
                  <button 
                    onClick={() => router.push(`/dashboard/articles/edit/${art.id}`)}
                    className="text-emerald-400 hover:text-emerald-300 text-xs font-bold flex items-center gap-1 shrink-0"
                  >
                    <span>تحرير</span>
                    <ArrowRight size={14} className={locale === 'ar' ? 'rotate-180' : ''} />
                  </button>
                </div>
              ))}
            </div>

            <div className="flex flex-col sm:flex-row gap-4 pt-4">
              <button
                onClick={() => router.push('/dashboard/articles')}
                className="flex-grow bg-white/5 hover:bg-white/10 text-foreground font-bold py-4 rounded-2xl flex items-center justify-center gap-2 border border-white/10 transition-all"
              >
                <LayoutGrid size={20} />
                <span>عرض الكل</span>
              </button>
              <button
                onClick={() => setResult(null)}
                className="flex-grow bg-primary text-primary-foreground font-bold py-4 rounded-2xl flex items-center justify-center gap-2 transition-all shadow-lg hover:shadow-primary/20"
              >
                <Download size={20} />
                <span>استيراد المزيد</span>
              </button>
            </div>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="p-6 bg-indigo-500/10 rounded-3xl border border-indigo-500/20 space-y-3">
          <div className="w-10 h-10 rounded-full bg-indigo-500/20 flex items-center justify-center text-indigo-400">
            <FileText size={20} />
          </div>
          <h4 className="font-bold text-indigo-300">تحويل المسودات</h4>
          <p className="text-xs text-gray-400 leading-relaxed">تُحفظ جميع المقالات المستوردة كمسودات، مما يتيح لك تحسينها باستخدام الذكاء الاصطناعي قبل النشر الفعلي.</p>
        </div>
        <div className="p-6 bg-emerald-500/10 rounded-3xl border border-emerald-500/20 space-y-3">
          <div className="w-10 h-10 rounded-full bg-emerald-500/20 flex items-center justify-center text-emerald-400">
            <ImageIcon className="w-5 h-5" />
          </div>
          <h4 className="font-bold text-emerald-300">استيراد الوسائط</h4>
          <p className="text-xs text-gray-400 leading-relaxed">نقوم تلقائياً بجلب الصور البارزة للمقالات لضمان ظهور موقعك بشكل احترافي منذ اللحظة الأولى.</p>
        </div>
      </div>
    </div>
  );
}
