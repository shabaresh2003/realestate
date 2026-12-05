import { NextResponse } from 'next/server';
import { checkSchema } from '@/lib/supabase';

export async function GET() {
  const schema = await checkSchema();
  return NextResponse.json({ ok: true, supabase: schema.ok, detail: schema.reason || 'ready' });
}
