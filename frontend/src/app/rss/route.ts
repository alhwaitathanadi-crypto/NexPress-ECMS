import { NextResponse } from 'next/server';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const siteId = searchParams.get('siteId');
  const categoryId = searchParams.get('categoryId');

  try {
    const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'process.env.NEXT_PUBLIC_API_URL';
    let url = `${apiUrl}/public/rss`;
    if (categoryId) {
      url = `${apiUrl}/public/rss/${categoryId}`;
    }
    if (siteId) {
      url += `?siteId=${siteId}`;
    }

    const res = await fetch(url, {
      headers: {
        'Content-Type': 'application/xml',
      },
      next: { revalidate: 3600 } // Cache for 1 hour
    });

    if (!res.ok) {
      return new NextResponse('Error fetching RSS', { status: res.status });
    }

    const xml = await res.text();
    
    return new NextResponse(xml, {
      status: 200,
      headers: {
        'Content-Type': 'application/xml',
        'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=59',
      },
    });
  } catch (error) {
    console.error('RSS fetch error:', error);
    return new NextResponse('Internal Server Error', { status: 500 });
  }
}
