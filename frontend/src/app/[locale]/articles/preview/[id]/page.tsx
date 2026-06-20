import { Metadata } from 'next';
import { cookies } from 'next/headers';

import PreviewClient from './PreviewClient';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api';

async function getArticlePreview(id: string) {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get('access_token')?.value;

    const res = await fetch(`${API_URL}/articles/${id}`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
      next: { revalidate: 0 },
    });
    if (!res.ok) return null;
    return res.json();
  } catch {
    return null;
  }
}

export const metadata: Metadata = {
  title: 'معاينة المقال | NexPress',
  robots: { index: false, follow: false },
};

export default async function PreviewPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const article = await getArticlePreview(id);

  if (!article) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-900 text-white">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-2">تعذر تحميل المعاينة</h1>
          <p className="text-slate-400">تأكد من أنك تملك الصلاحيات الكافية للوصول لهذا المقال.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="relative">
      <div className="fixed top-4 right-4 z-50 bg-amber-500 text-black px-4 py-1 rounded-full text-xs font-bold shadow-lg animate-pulse">
        وضع المعاينة المباشرة
      </div>
      <PreviewClient initialArticle={article} articleId={id} />
    </div>
  );
}
