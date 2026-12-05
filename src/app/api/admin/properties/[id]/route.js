import { NextResponse } from 'next/server';
import { auth0 } from '@/lib/auth0';
import { AMENITIES, CATEGORIES, FACINGS } from '@/lib/domain';
import { deleteAdminProperty, isAuthorizedAdmin, quickAdminPropertyAction, updateAdminProperty } from '@/lib/supabase';

export async function POST(request, { params }) {
  const session = await auth0.getSession();
  if (!session) return NextResponse.json({ ok: false, error: 'Unauthorized' }, { status: 401 });
  const authCheck = await isAuthorizedAdmin(session.user?.email);
  if (!authCheck.ok) return NextResponse.json({ ok: false, error: authCheck.reason }, { status: 403 });

  const { id } = await params;
  const propId = Number(id);
  const ct = request.headers.get('content-type') || '';

  try {
    if (ct.includes('application/json')) {
      const body = await request.json();
      if (body.action === 'delete') {
        await deleteAdminProperty(propId);
        return NextResponse.json({ ok: true, deleted: true });
      }
      await quickAdminPropertyAction(propId, body.action);
      return NextResponse.json({ ok: true });
    }

    const fd = await request.formData();
    const get = (k) => String(fd.get(k) || '').trim();
    const payload = {
      title: get('title').slice(0, 140),
      category: CATEGORIES.includes(get('category')) ? get('category') : 'Residential',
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
      facing: FACINGS.includes(get('facing')) ? get('facing') : '',
      amenities: fd.getAll('amenities').map(String).filter((a) => AMENITIES.includes(a)),
      lat: get('lat'),
      lng: get('lng'),
      video_url: get('video_url').slice(0, 300),
      delete_images: fd.getAll('delete_images').map((x) => Number(x)).filter(Boolean),
      internal_owner_name: get('internal_owner_name').slice(0, 120),
      internal_owner_phone: get('internal_owner_phone').slice(0, 40),
      internal_owner_email: get('internal_owner_email').slice(0, 120),
      internal_legal_status: get('internal_legal_status').slice(0, 60),
      internal_doc_ref: get('internal_doc_ref').slice(0, 120),
      internal_valuation: get('internal_valuation').slice(0, 200),
      internal_commission: get('internal_commission').slice(0, 200),
      internal_notes: get('internal_notes').slice(0, 8000),
    };
    const files = fd.getAll('images').filter((f) => f && typeof f.arrayBuffer === 'function' && f.size > 0);
    if (!payload.title) return NextResponse.json({ ok: false, error: 'Title is required.' }, { status: 422 });

    await updateAdminProperty(propId, payload, files);
    return NextResponse.json({ ok: true });
  } catch (e) {
    return NextResponse.json({ ok: false, error: e.message }, { status: 500 });
  }
}
