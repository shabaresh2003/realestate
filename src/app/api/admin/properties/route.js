import { NextResponse } from 'next/server';
import { auth0 } from '@/lib/auth0';
import { AMENITIES, CATEGORIES, FACINGS } from '@/lib/domain';
import { createAdminProperty, isAuthorizedAdmin } from '@/lib/supabase';

function parseForm(fd) {
  const get = (k) => String(fd.get(k) || '').trim();
  const amenities = fd.getAll('amenities').map(String).filter((a) => AMENITIES.includes(a));
  const category = CATEGORIES.includes(get('category')) ? get('category') : 'Residential';
  const facing = FACINGS.includes(get('facing')) ? get('facing') : '';
  const files = fd.getAll('images').filter((f) => f && typeof f.arrayBuffer === 'function' && f.size > 0);
  return {
    payload: {
      title: get('title').slice(0, 140),
      category,
      status: get('status') === 'sold' ? 'sold' : 'available',
      publish_state: get('publish_state') === 'published' ? 'published' : 'draft',
      featured: fd.get('featured') === '1' || fd.get('featured') === 'on',
      city: get('city').slice(0, 60),
      locality: get('locality').slice(0, 80),
      address: get('address').slice(0, 250),
      description: get('description').slice(0, 8000),
      area_size: get('area_size'),
      area_unit: ['sqft', 'sqyd', 'gunta', 'acre'].includes(get('area_unit')) ? get('area_unit') : 'sqft',
      bedrooms: get('bedrooms'),
      bathrooms: get('bathrooms'),
      facing,
      amenities,
      lat: get('lat'),
      lng: get('lng'),
      video_url: get('video_url').slice(0, 300),
      internal_owner_name: get('internal_owner_name').slice(0, 120),
      internal_owner_phone: get('internal_owner_phone').slice(0, 40),
      internal_owner_email: get('internal_owner_email').slice(0, 120),
      internal_legal_status: get('internal_legal_status').slice(0, 60),
      internal_doc_ref: get('internal_doc_ref').slice(0, 120),
      internal_valuation: get('internal_valuation').slice(0, 200),
      internal_commission: get('internal_commission').slice(0, 200),
      internal_notes: get('internal_notes').slice(0, 8000),
    },
    files,
  };
}

export async function POST(request) {
  const session = await auth0.getSession();
  if (!session) return NextResponse.json({ ok: false, error: 'Unauthorized' }, { status: 401 });
  const authCheck = await isAuthorizedAdmin(session.user?.email);
  if (!authCheck.ok) return NextResponse.json({ ok: false, error: authCheck.reason }, { status: 403 });

  try {
    const fd = await request.formData();
    const { payload, files } = parseForm(fd);
    if (!payload.title) return NextResponse.json({ ok: false, error: 'Title is required.' }, { status: 422 });
    const created = await createAdminProperty(payload, files, session.user.email || '');
    return NextResponse.json({ ok: true, ...created });
  } catch (e) {
    return NextResponse.json({ ok: false, error: e.message }, { status: 500 });
  }
}
