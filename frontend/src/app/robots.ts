import { MetadataRoute } from 'next'

export default function robots(): MetadataRoute.Robots {
  const baseUrl = process.env.FRONTEND_URL || 'https://nexpress.io'

  return {
    rules: {
      userAgent: '*',
      allow: ['/', '/ar', '/en', '/articles/', '/api/public/'],
      disallow: [
        '/dashboard/', 
        '/login/', 
        '/register/', 
        '/api/auth/', 
        '/settings/'
      ],
    },
    sitemap: `${baseUrl}/sitemap.xml`,
  }
}
