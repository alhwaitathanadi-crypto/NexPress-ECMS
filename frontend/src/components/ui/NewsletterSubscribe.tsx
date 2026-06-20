"use client";

import { Mail, ArrowLeft, Loader2, CheckCircle } from 'lucide-react';
import { useState } from 'react';

import api from '@/services/api';

export default function NewsletterSubscribe() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;

    setLoading(true);
    setError('');
    try {
      await api.post('/newsletters/subscribe', { email });
      setSuccess(true);
      setEmail('');
    } catch (err: unknown) {
      const message = (err as { response?: { data?: { message?: string } } }).response?.data?.message;
      setError(message || 'تعذر الاشتراك، تأكد من صحة البريد الإلكتروني.');
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="glass-card p-6 rounded-2xl flex items-center gap-3 text-emerald-400 bg-emerald-500/10 border-emerald-500/20">
        <CheckCircle size={24} />
        <div>
          <h4 className="font-bold">تم الاشتراك بنجاح!</h4>
          <p className="text-xs text-white/70">شكراً لك، ستصلك أحدث الاخبار قريباً.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="glass-card p-6 rounded-2xl space-y-4">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary">
          <Mail size={20} />
        </div>
        <div>
          <h3 className="font-bold text-lg">اشترك بالنشرة البريدية</h3>
          <p className="text-xs text-muted-foreground">احصل على أهم الأخبار الموثوقة أسبوعياً.</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="flex gap-2">
        <input 
          type="email" 
          required
          value={email}
          onChange={e => setEmail(e.target.value)}
          placeholder="بريدك الإلكتروني..."
          className="bg-white/5 border border-white/10 rounded-xl py-2 px-4 shadow-inner text-sm flex-1 focus:outline-none focus:border-primary/50"
        />
        <button 
          type="submit" 
          disabled={loading || !email}
          className="bg-primary text-primary-foreground p-2 px-4 rounded-xl font-bold flex flex-shrink-0 items-center justify-center disabled:opacity-50 hover:shadow-lg transition-all"
        >
          {loading ? <Loader2 size={18} className="animate-spin" /> : <ArrowLeft size={18} />}
        </button>
      </form>
      {error && <p className="text-xs text-red-400">{error}</p>}
    </div>
  );
}
