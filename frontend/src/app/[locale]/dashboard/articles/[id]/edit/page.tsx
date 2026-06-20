"use client";

import { Loader2, ArrowRight } from 'lucide-react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useTranslations, useLocale } from 'next-intl';
import { useEffect, useState } from 'react';

import ArticleForm from '@/components/articles/ArticleForm';
import api from '@/services/api';

interface Article {
  id: string;
  title: string;
  content: string;
}

export default function EditArticlePage() {
  const t = useTranslations('Articles');
  const locale = useLocale();
  const { id } = useParams();
  const [article, setArticle] = useState<Article | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchArticle = async () => {
      try {
        const response = await api.get(`/articles/${id}`);
        setArticle(response.data);
      } catch (err) {
        console.error('Failed to fetch article', err);
      } finally {
        setLoading(false);
      }
    };

    if (id) fetchArticle();
  }, [id]);

  if (loading) {
    return (
      <div className="h-96 flex items-center justify-center">
        <Loader2 className="animate-spin text-primary" size={40} />
      </div>
    );
  }

  if (!article) {
    return (
      <div className="text-center py-20" dir={locale === 'ar' ? 'rtl' : 'ltr'}>
        <h2 className="text-2xl font-bold mb-4">{t('notFound')}</h2>
        <Link href="/dashboard/articles" className="text-primary hover:underline flex items-center justify-center gap-2">
          {locale === 'ar' ? <ArrowRight className="rotate-0" size={18} /> : <ArrowRight className="rotate-180" size={18} />}
          {t('backToArticles')}
        </Link>
      </div>
    );
  }

  return (
    <ArticleForm initialData={article} isEdit={true} />
  );
}
