import { MetadataRoute } from 'next';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api';
const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';

export default async function sitemap({
  params,
}: {
  params: { locale: string };
}): Promise<MetadataRoute.Sitemap> {
  const { locale } = params;

  try {
    const [articlesRes, categoriesRes, tagsRes] = await Promise.all([
      fetch(`${API_URL}/articles?status=PUBLISHED&limit=1000`, { next: { revalidate: 3600 } }),
      fetch(`${API_URL}/categories?limit=100`, { next: { revalidate: 3600 } }),
      fetch(`${API_URL}/tags?limit=100`, { next: { revalidate: 3600 } }),
    ]);
    
    const articlesData = await articlesRes.json();
    const categoriesData = await categoriesRes.json();
    const tagsData = await tagsRes.json();

    const articleEntries = (articlesData.items || []).map((article: any) => ({
      url: `${SITE_URL}/${locale}/articles/${article.slug}`,
      lastModified: new Date(article.updatedAt),
      changeFrequency: 'weekly' as const,
      priority: 0.8,
    }));

    const categoryEntries = (categoriesData || []).map((cat: any) => ({
      url: `${SITE_URL}/${locale}/category/${cat.slug}`,
      lastModified: new Date(),
      changeFrequency: 'daily' as const,
      priority: 0.6,
    }));

    const tagEntries = (tagsData || []).map((tag: any) => ({
      url: `${SITE_URL}/${locale}/tag/${tag.slug}`,
      lastModified: new Date(),
      changeFrequency: 'daily' as const,
      priority: 0.5,
    }));

    return [
      {
        url: `${SITE_URL}/${locale}`,
        lastModified: new Date(),
        changeFrequency: 'daily' as const,
        priority: 1,
      },
      ...articleEntries,
      ...categoryEntries,
      ...tagEntries,
    ];
  } catch (error) {
    console.error('Sitemap generation error:', error);
    // Return at least the home page if fetching fails
    return [
      {
        url: `${SITE_URL}/${locale}`,
        lastModified: new Date(),
        changeFrequency: 'daily' as const,
        priority: 1,
      },
    ];
  }
}
