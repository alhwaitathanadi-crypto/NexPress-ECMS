import axios from 'axios';
import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const limit = searchParams.get('limit') || '6';

  try {
    const response = await axios.get(`${process.env.NEXT_PUBLIC_API_URL}/recommendations/trending`, {
      params: { limit },
    });
    return NextResponse.json(response.data);
  } catch (error: unknown) {
    console.error('Trending articles error:', error);
    return NextResponse.json({ error: 'Failed to fetch trending articles' }, { status: 500 });
  }
}
