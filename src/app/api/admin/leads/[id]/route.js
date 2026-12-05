import { NextResponse } from 'next/server';
import { auth0 } from '@/lib/auth0';
import { LEAD_STATUSES } from '@/lib/domain';
import { updateAdminLeadStatus } from '@/lib/supabase';

export async function POST(request, { params }) {
  const session = await auth0.getSession();
  if (!session) return NextResponse.json({ ok: false, error: 'Unauthorized' }, { status: 401 });
  const { id } = await params;
  const body = await request.json().catch(() => ({}));
  if (!LEAD_STATUSES[body.status]) return NextResponse.json({ ok: false, error: 'Invalid status' }, { status: 422 });
  await updateAdminLeadStatus(Number(id), body.status);
  return NextResponse.json({ ok: true });
}
