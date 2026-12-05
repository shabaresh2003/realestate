import { NextResponse } from 'next/server';
import { handleChat } from '@/lib/chatbot';

export async function POST(request) {
  try {
    const body = await request.json().catch(() => ({}));
    const result = await handleChat(body, { page: request.headers.get('referer') || '' });
    return NextResponse.json({ ok: true, ...result });
  } catch (e) {
    console.error('[chat]', e);
    return NextResponse.json({ ok: false, error: 'Chat is unavailable right now.' }, { status: 500 });
  }
}
