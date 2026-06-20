import axios from 'axios';
import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';

const BACKEND_URL = process.env.BACKEND_URL || 'process.env.NEXT_PUBLIC_API_URL';

export async function POST(req: Request) {
  const cookieStore = await cookies();
  const token = cookieStore.get('access_token')?.value;
  if (!token) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const body = await req.json();

  try {
    const response = await axios.post(`${BACKEND_URL}/subscriptions/checkout`, body, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
    return NextResponse.json(response.data);
  } catch (error: unknown) {
    let status = 500;
    let msg = 'Internal Server Error';
    
    if (axios.isAxiosError(error)) {
      status = error.response?.status || 500;
      msg = error.response?.data?.message || error.message || 'Internal Server Error';
    }
    
    return NextResponse.json({ error: msg }, { status });
  }
}
