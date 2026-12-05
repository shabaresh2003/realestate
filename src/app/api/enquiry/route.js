import { NextResponse } from 'next/server';
import { normalizePhone, validEmail } from '@/lib/domain';
import { createLead } from '@/lib/supabase';

export async function POST(request) {
  const b = await request.json().catch(() => ({}));
  if (b.website) return NextResponse.json({ ok: true });
  const ts = parseInt(b.ts, 10);
  if (!ts || Date.now() - ts < 1500) return NextResponse.json({ ok: true });

  const errors = {};
  const name = String(b.name || '').trim().slice(0, 80);
  const phone = normalizePhone(b.phone);
  const email = String(b.email || '').trim().slice(0, 120);

  if (name.length < 2) errors.name = 'Please enter your name.';
  if (!phone) errors.phone = 'Please enter a valid phone number.';
  if (email && !validEmail(email)) errors.email = 'Please enter a valid email address.';
  if (Object.keys(errors).length) return NextResponse.json({ ok: false, errors }, { status: 422 });

  const out = await createLead({
    name,
    phone,
    email,
    message: b.message,
    property_id: parseInt(b.property_id, 10) || null,
    source: b.source === 'contact' ? 'contact page' : 'property page',
    page_url: request.headers.get('referer') || '',
  });
  if (!out.ok) return NextResponse.json({ ok: false, error: out.error || 'Could not save enquiry.' }, { status: 500 });
  return NextResponse.json({ ok: true });
}
