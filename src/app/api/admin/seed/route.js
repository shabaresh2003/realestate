import { NextResponse } from 'next/server';
import { auth0 } from '@/lib/auth0';
import { isAuthorizedAdmin, seedDemoToSupabase } from '@/lib/supabase';

export async function POST() {
  const session = await auth0.getSession();
  if (!session) return NextResponse.json({ ok: false, error: 'Unauthorized' }, { status: 401 });
  const authCheck = await isAuthorizedAdmin(session.user?.email);
  if (!authCheck.ok) return NextResponse.json({ ok: false, error: authCheck.reason }, { status: 403 });
  try {
    const res = await seedDemoToSupabase(session.user.email || 'admin@infinityprop.example');
    return NextResponse.json({ ok: true, ...res });
  } catch (e) {
    return NextResponse.json({ ok: false, error: e.message }, { status: 500 });
  }
}
