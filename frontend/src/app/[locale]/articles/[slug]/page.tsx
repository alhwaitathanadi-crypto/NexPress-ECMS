import type { Metadata } from 'next';

import PublicArticlePage from './PublicArticlePage';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'process.env.NEXT_PUBLIC_API_URL';

async function getArticle(slug: string) {
  try {
    const res = await fetch(`${API_URL}/articles/slug/${slug}`, { next: { revalidate: 60 } });
    if (!res.ok) return null;
    return res.json();
  } catch {
    return null;
  }
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string; locale: string }> }): Promise<Metadata> {
  const { slug, locale } = await params;
  const article = await getArticle(slug);
  if (!article) return { title: 'المقال غير موجود' };

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';
  const imageUrl = article.metaTags?.ogImage || article.featuredImage
    ? `${siteUrl}${article.metaTags?.ogImage || article.featuredImage}`
    : `${siteUrl}/og-default.png`;

  return {
    title: article.metaTags?.ogTitle || article.title,
    description: article.metaTags?.ogDescription || article.metaTags?.description || article.excerpt || '',
    keywords: article.metaTags?.tags,
    alternates: {
      canonical: article.metaTags?.canonicalUrl || `${siteUrl}/${locale}/articles/${slug}`,
    },
    openGraph: {
      title: article.metaTags?.ogTitle || article.title,
      description: article.metaTags?.ogDescription || article.excerpt || '',
      url: `${siteUrl}/${locale}/articles/${slug}`,
      images: [{ url: imageUrl, width: 1200, height: 630 }],
      type: 'article',
      publishedTime: article.publishedAt,
      siteName: 'NexPress',
    },
    twitter: {
      card: article.metaTags?.twitterCard || 'summary_large_image',
      title: article.metaTags?.ogTitle || article.title,
      description: article.metaTags?.ogDescription || article.excerpt || '',
      images: [imageUrl],
    },
  };
}

export default async function ArticleSlugPage({ params }: { params: Promise<{ slug: string; locale: string }> }) {
  const { slug, locale } = await params;
  const article = await getArticle(slug);

  if (!article) return <PublicArticlePage article={null} slug={slug} />;

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';
  
  // JSON-LD NewsArticle Schema
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'NewsArticle',
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': `${siteUrl}/${locale}/articles/${slug}`,
    },
    headline: article.title,
    description: article.metaTags?.description || article.excerpt || article.title,
    image: article.featuredImage ? [`${siteUrl}${article.featuredImage}`] : [],
    datePublished: article.publishedAt,
    dateModified: article.updatedAt || article.publishedAt,
    author: {
      '@type': 'Person',
      name: article.author?.fullName || article.authorRef?.name || 'فريق التحرير',
      url: `${siteUrl}/${locale}/authors/${article.author?.id || article.authorRefId || 'editorial'}`,
    },
    publisher: {
      '@type': 'Organization',
      name: 'NexPress',
      logo: {
        '@type': 'ImageObject',
        url: `${siteUrl}/logo.png`,
      },
    },
    articleBody: (article.content || '').replace(/<[^>]*>/g, '').trim(),
    keywords: (article.metaTags?.tags || []).join(', '),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <PublicArticlePage article={article} slug={slug} />
    </>
  );
}
