import { MetadataRoute } from 'next'

import { routing } from '@/i18n/routing'

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000'

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = process.env.FRONTEND_URL || 'https://nexpress.io'

  // 1. Fetch Articles for Sitemap
  let articles = []
  try {
    const res = await fetch(`${API_BASE}/articles/public`, {
      next: { revalidate: 3600 } // Cache for 1 hour
    })
    if (res.ok) {
      const data = await res.json()
      articles = data.results || []
    }
  } catch (error) {
    console.error('Failed to fetch articles for sitemap', error)
  }

  // 2. Static Pages (Home etc for both locales)
  const staticPages = routing.locales.map((locale) => ({
    url: `${baseUrl}/${locale}`,
    lastModified: new Date(),
    changeFrequency: 'daily' as const,
    priority: 1,
  }))

  // 3. Dynamic Article Pages
  const articlePages = articles.map((article: any) => ({
    url: `${baseUrl}/${article.locale || 'ar'}/articles/${article.slug}`,
    lastModified: new Date(article.updatedAt || article.createdAt),
    changeFrequency: 'weekly' as const,
    priority: 0.8,
  }))

  return [
    ...staticPages,
    ...articlePages,
  ]
}
