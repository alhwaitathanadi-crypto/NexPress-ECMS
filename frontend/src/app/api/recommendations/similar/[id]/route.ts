import axios from 'axios';
import { NextRequest, NextResponse } from 'next/server';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { searchParams } = new URL(request.url);
  const limit = searchParams.get('limit') || '4';
  const { id } = await params;

  try {
    const response = await axios.get(`${process.env.NEXT_PUBLIC_API_URL}/recommendations/similar/${id}`, {
      params: { limit },
    });
    return NextResponse.json(response.data);
  } catch (error: unknown) {
    console.error('Similar articles error:', error);
    return NextResponse.json({ error: 'Failed to fetch similar articles' }, { status: 500 });
  }
}
