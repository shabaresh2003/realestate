import { createClient } from '@supabase/supabase-js';
import crypto from 'crypto';
import {
  DEFAULT_SETTINGS,
  SECTOR_MAP,
  SEED_DEMO_ITEMS,
  SEED_POSTS,
  SUPABASE_SAMPLE_BASE,
  slugify,
  toSqft,
} from './domain.js';

let _client = null;
export function getSupabase() {
  if (_client) return _client;
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SECRET_KEY;
  if (!url || !key) return null;
  _client = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
  return _client;
}

// Explicit public columns — confidential internal_* admin fields are NEVER selected for public pages/APIs.
export const PUBLIC_COLS = [
  'id', 'code', 'slug', 'title', 'category', 'listing_type', 'status', 'publish_state',
  'featured', 'price', 'city', 'locality', 'address', 'description', 'area_size', 'area_unit',
  'area_sqft', 'bedrooms', 'bathrooms', 'facing', 'amenities', 'lat', 'lng', 'video_url',
  'views', 'created_at', 'updated_at',
].join(', ');

function mapFallbackProperty(item, idx) {
  const id = idx + 1;
  return {
    id,
    code: item.code,
    slug: item.slug,
    title: item.title,
    category: item.category,
    listing_type: 'sale',
    status: item.status,
    publish_state: 'published',
    featured: item.featured,
    price: 0,
    city: item.city,
    locality: item.locality,
    address: `${item.locality}, ${item.city}`,
    description: `${item.title}. A well-positioned ${item.category.toLowerCase()} property offering verified layout details, clear access, and strong utility infrastructure.\n\nPublic specifications and measurements are reviewed by our team before publishing. Reach out to schedule an in-person visit or live video tour at a time that suits you.`,
    area_size: item.area_size,
    area_unit: item.area_unit,
    area_sqft: toSqft(item.area_size, item.area_unit),
    bedrooms: item.bedrooms,
    bathrooms: item.bathrooms,
    facing: item.facing,
    amenities: item.amenities,
    lat: null,
    lng: null,
    video_url: '',
    views: 120 - idx * 7,
    created_at: new Date(Date.now() - idx * 86400000).toISOString(),
    updated_at: new Date(Date.now() - idx * 86400000).toISOString(),
    cover: `${SUPABASE_SAMPLE_BASE}/${item.imgs[0]}`,
    images: item.imgs.map((f, i) => ({ id: i + 1, url: `${SUPABASE_SAMPLE_BASE}/${f}`, sort_order: i + 1 })),
  };
}

export async function checkSchema() {
  const sb = getSupabase();
  if (!sb) return { ok: false, reason: 'Missing SUPABASE_URL or SUPABASE_SECRET_KEY' };
  const { error } = await sb.from('properties').select('id').limit(1);
  if (error) return { ok: false, reason: error.message };
  return { ok: true };
}

function attachCovers(rows, images) {
  const byProp = new Map();
  for (const im of images || []) {
    if (!byProp.has(im.property_id)) byProp.set(im.property_id, []);
    byProp.get(im.property_id).push(im);
  }
  return (rows || []).map((r) => {
    const imgs = (byProp.get(r.id) || []).sort((a, b) => a.sort_order - b.sort_order || a.id - b.id);
    return { ...r, cover: imgs[0]?.url || '/img/placeholder.svg' };
  });
}

function filterFallback(f = {}) {
  let rows = SEED_DEMO_ITEMS.map(mapFallbackProperty);
  if (f.city) rows = rows.filter((r) => r.city.toLowerCase() === f.city.toLowerCase());
  if (f.location) {
    const q = f.location.toLowerCase();
    rows = rows.filter((r) => `${r.city} ${r.locality} ${r.address}`.toLowerCase().includes(q));
  }
  if (f.category) {
    const g = SECTOR_MAP[f.category];
    rows = rows.filter((r) => (g ? g.includes(r.category) : r.category === f.category));
  }
  if (f.status) rows = rows.filter((r) => r.status === f.status);
  if (f.featured) rows = rows.filter((r) => r.featured);
  if (f.facing) rows = rows.filter((r) => r.facing === f.facing);
  if (f.minArea) rows = rows.filter((r) => r.area_sqft >= f.minArea);
  if (f.maxArea) rows = rows.filter((r) => r.area_sqft <= f.maxArea);
  if (f.beds) rows = rows.filter((r) => r.bedrooms >= f.beds);
  if (f.q) {
    const q = f.q.toLowerCase();
    rows = rows.filter((r) => `${r.title} ${r.description} ${r.code} ${r.locality} ${r.city} ${r.category}`.toLowerCase().includes(q));
  }
  if (f.amenities?.length) {
    rows = rows.filter((r) => f.amenities.every((a) => (r.amenities || []).includes(a)));
  }
  if (f.sort === 'area_desc') rows.sort((a, b) => b.area_sqft - a.area_sqft);
  else if (f.sort === 'popular') rows.sort((a, b) => b.views - a.views);
  const perPage = f.perPage || 12;
  const page = Math.max(1, f.page || 1);
  const total = rows.length;
  return {
    rows: rows.slice((page - 1) * perPage, page * perPage),
    total,
    page,
    perPage,
    pages: Math.max(1, Math.ceil(total / perPage)),
    fallback: true,
  };
}

export async function searchPublicProperties(f = {}) {
  const sb = getSupabase();
  if (!sb) return filterFallback(f);

  const perPage = f.perPage || 12;
  const page = Math.max(1, f.page || 1);

  let q = sb.from('properties').select(PUBLIC_COLS, { count: 'exact' }).eq('publish_state', 'published');
  if (f.city) q = q.ilike('city', f.city);
  if (f.location) q = q.or(`city.ilike.%${f.location}%,locality.ilike.%${f.location}%,address.ilike.%${f.location}%`);
  if (f.category) {
    const group = SECTOR_MAP[f.category];
    q = group ? q.in('category', group) : q.eq('category', f.category);
  }
  if (f.status) q = q.eq('status', f.status);
  if (f.featured) q = q.eq('featured', true);
  if (f.facing) q = q.eq('facing', f.facing);
  if (f.minArea) q = q.gte('area_sqft', f.minArea);
  if (f.maxArea) q = q.lte('area_sqft', f.maxArea);
  if (f.beds) q = q.gte('bedrooms', f.beds);
  if (f.q) q = q.or(`title.ilike.%${f.q}%,description.ilike.%${f.q}%,code.ilike.%${f.q}%,locality.ilike.%${f.q}%,city.ilike.%${f.q}%,category.ilike.%${f.q}%`);
  if (f.amenities?.length) q = q.contains('amenities', f.amenities);

  if (f.sort === 'area_desc') q = q.order('area_sqft', { ascending: false });
  else if (f.sort === 'popular') q = q.order('views', { ascending: false });
  else q = q.order('status', { ascending: true }).order('created_at', { ascending: false });

  q = q.range((page - 1) * perPage, page * perPage - 1);

  const { data, count, error } = await q;
  if (error) return filterFallback(f);

  const ids = (data || []).map((r) => r.id);
  let imgs = [];
  if (ids.length) {
    const res = await sb.from('property_images').select('*').in('property_id', ids);
    imgs = res.data || [];
  }
  const total = count || 0;
  return {
    rows: attachCovers(data, imgs),
    total,
    page,
    perPage,
    pages: Math.max(1, Math.ceil(total / perPage)),
    fallback: false,
  };
}

export async function getPublicPropertyBySlug(slug, allowDraft = false) {
  const sb = getSupabase();
  if (!sb) {
    const item = SEED_DEMO_ITEMS.map(mapFallbackProperty).find((x) => x.slug === slug);
    return item || null;
  }
  let q = sb.from('properties').select(PUBLIC_COLS).eq('slug', slug);
  if (!allowDraft) q = q.eq('publish_state', 'published');
  const { data, error } = await q.maybeSingle();
  if (error) {
    const item = SEED_DEMO_ITEMS.map(mapFallbackProperty).find((x) => x.slug === slug);
    return item || null;
  }
  if (!data) return null;
  const { data: imgs } = await sb.from('property_images').select('*').eq('property_id', data.id).order('sort_order').order('id');
  return { ...data, images: imgs || [] };
}

export async function incrementPropertyViews(id) {
  const sb = getSupabase();
  if (!sb || !id) return;
  const { data } = await sb.from('properties').select('views').eq('id', id).maybeSingle();
  if (data) await sb.from('properties').update({ views: (data.views || 0) + 1 }).eq('id', id);
}

export async function getSimilarProperties(prop, n = 3) {
  const res = await searchPublicProperties({ status: 'available', perPage: 12 });
  return res.rows
    .filter((r) => r.id !== prop.id)
    .sort((a, b) => {
      const sA = (a.category === prop.category ? 2 : 0) + (a.city === prop.city ? 1 : 0);
      const sB = (b.category === prop.category ? 2 : 0) + (b.city === prop.city ? 1 : 0);
      return sB - sA;
    })
    .slice(0, n);
}

export async function getCategoryCounts() {
  const res = await searchPublicProperties({ status: 'available', perPage: 200 });
  const map = {};
  for (const r of res.rows) map[r.category] = (map[r.category] || 0) + 1;
  map.Residential = (map.Residential || 0) + (map.Apartment || 0) + (map.Villa || 0) + (map['Independent House'] || 0);
  map.Agriculture = (map.Agriculture || 0) + (map['Agricultural Land'] || 0) + (map['Farm House'] || 0);
  return map;
}

export async function getDistinctLocations() {
  const res = await searchPublicProperties({ perPage: 200 });
  const cities = [...new Set(res.rows.map((r) => r.city).filter(Boolean))].sort();
  const localities = [...new Set(res.rows.map((r) => r.locality).filter(Boolean))].sort();
  return { cities, localities };
}

export async function getSettings() {
  const sb = getSupabase();
  if (!sb) return DEFAULT_SETTINGS;
  const { data, error } = await sb.from('settings').select('key, value');
  if (error || !data?.length) return DEFAULT_SETTINGS;
  const out = { ...DEFAULT_SETTINGS };
  for (const row of data) out[row.key] = row.value;
  return out;
}

export async function getPublicPosts(page = 1) {
  const sb = getSupabase();
  if (!sb) {
    return { posts: SEED_POSTS.map((p, i) => ({ ...p, id: i + 1, created_at: new Date().toISOString() })), total: SEED_POSTS.length, page: 1, pages: 1 };
  }
  const { data, count, error } = await sb
    .from('posts')
    .select('*', { count: 'exact' })
    .eq('published', true)
    .order('created_at', { ascending: false })
    .range((page - 1) * 9, page * 9 - 1);
  if (error) {
    return { posts: SEED_POSTS.map((p, i) => ({ ...p, id: i + 1, created_at: new Date().toISOString() })), total: SEED_POSTS.length, page: 1, pages: 1 };
  }
  const total = count || 0;
  return { posts: data || [], total, page, pages: Math.max(1, Math.ceil(total / 9)) };
}

export async function getPublicPostBySlug(slug) {
  const sb = getSupabase();
  if (!sb) return SEED_POSTS.find((p) => p.slug === slug) || null;
  const { data, error } = await sb.from('posts').select('*').eq('slug', slug).eq('published', true).maybeSingle();
  if (error) return SEED_POSTS.find((p) => p.slug === slug) || null;
  return data;
}

export async function createLead(input) {
  const sb = getSupabase();
  if (!sb) return { ok: true, id: null };
  const { data, error } = await sb
    .from('leads')
    .insert({
      name: String(input.name || '').trim().slice(0, 80),
      phone: String(input.phone || '').trim().slice(0, 30),
      email: String(input.email || '').trim().slice(0, 120),
      message: String(input.message || '').trim().slice(0, 2000),
      property_id: input.property_id || null,
      source: String(input.source || 'form').slice(0, 40),
      page_url: String(input.page_url || '').slice(0, 300),
      status: 'new',
    })
    .select('id')
    .single();
  if (error) return { ok: false, error: error.message };
  return { ok: true, id: data.id };
}

// ---------------- ADMIN ONLY QUERIES (Authenticated via Auth0) ----------------

export async function isAuthorizedAdmin(email) {
  const clean = String(email || '').trim().toLowerCase();
  if (!clean) return { ok: false, reason: 'Missing account email.' };

  const pinned = String(process.env.ADMIN_EMAIL || '').trim().toLowerCase();
  if (pinned) {
    return clean === pinned
      ? { ok: true, adminEmail: pinned }
      : { ok: false, reason: 'Single-admin demo mode: this account is not authorized.' };
  }

  const sb = getSupabase();
  if (!sb) return { ok: true, adminEmail: clean };

  const { data } = await sb.from('settings').select('value').eq('key', 'primary_admin_email').maybeSingle();
  const existing = String(data?.value || '').trim().toLowerCase();
  if (!existing) {
    await sb.from('settings').upsert({ key: 'primary_admin_email', value: clean }, { onConflict: 'key' });
    return { ok: true, adminEmail: clean };
  }
  return clean === existing
    ? { ok: true, adminEmail: existing }
    : { ok: false, reason: `Single-admin demo mode: only ${existing} is authorized.` };
}

export async function getAdminDashboardStats() {
  const sb = getSupabase();
  if (!sb) return { schemaOk: false, propsCount: 0, published: 0, drafts: 0, sold: 0, leadsCount: 0, freshLeads: 0, recentLeads: [] };
  const schema = await checkSchema();
  if (!schema.ok) return { schemaOk: false, schemaError: schema.reason, propsCount: 0, published: 0, drafts: 0, sold: 0, leadsCount: 0, freshLeads: 0, recentLeads: [] };

  const [{ data: props }, { data: leads }] = await Promise.all([
    sb.from('properties').select('id, publish_state, status, views, title, code').order('views', { ascending: false }),
    sb.from('leads').select('id, name, phone, status, source, message, created_at, property_id').order('created_at', { ascending: false }).limit(20),
  ]);
  const pList = props || [];
  const lList = leads || [];
  return {
    schemaOk: true,
    propsCount: pList.length,
    published: pList.filter((p) => p.publish_state === 'published').length,
    drafts: pList.filter((p) => p.publish_state === 'draft').length,
    sold: pList.filter((p) => p.status === 'sold').length,
    leadsCount: lList.length,
    freshLeads: lList.filter((l) => l.status === 'new').length,
    recentLeads: lList.slice(0, 8),
    topProps: pList.slice(0, 5),
  };
}

export async function getAdminProperties(filters = {}) {
  const sb = getSupabase();
  if (!sb) return { rows: [], schemaOk: false };
  let q = sb.from('properties').select('*').order('created_at', { ascending: false });
  if (filters.state) q = q.eq('publish_state', filters.state);
  if (filters.status) q = q.eq('status', filters.status);
  if (filters.q) q = q.or(`title.ilike.%${filters.q}%,code.ilike.%${filters.q}%,city.ilike.%${filters.q}%,locality.ilike.%${filters.q}%`);
  const { data, error } = await q;
  if (error) return { rows: [], schemaOk: false, error: error.message };
  const ids = (data || []).map((r) => r.id);
  let imgs = [];
  if (ids.length) {
    const res = await sb.from('property_images').select('*').in('property_id', ids);
    imgs = res.data || [];
  }
  return { rows: attachCovers(data, imgs), schemaOk: true };
}

export async function getAdminPropertyById(id) {
  const sb = getSupabase();
  if (!sb) return null;
  const { data, error } = await sb.from('properties').select('*').eq('id', id).maybeSingle();
  if (error || !data) return null;
  const { data: imgs } = await sb.from('property_images').select('*').eq('property_id', id).order('sort_order').order('id');
  return { ...data, images: imgs || [] };
}

export async function uploadImagesToSupabase(propertyId, files) {
  const sb = getSupabase();
  if (!sb || !files?.length) return 0;
  const { data: existing } = await sb.from('property_images').select('sort_order').eq('property_id', propertyId).order('sort_order', { ascending: false }).limit(1);
  let order = existing?.[0]?.sort_order || 0;
  let uploaded = 0;
  for (const file of files) {
    if (!file || typeof file.arrayBuffer !== 'function' || !file.size) continue;
    const buf = Buffer.from(await file.arrayBuffer());
    const ext = (file.name || 'img.webp').split('.').pop()?.toLowerCase().replace(/[^a-z0-9]/g, '') || 'jpg';
    const storagePath = `uploads/${propertyId}/${crypto.randomBytes(10).toString('hex')}.${ext}`;
    const { error: upErr } = await sb.storage.from('property-images').upload(storagePath, buf, {
      contentType: file.type || 'image/jpeg',
      upsert: false,
    });
    if (!upErr) {
      const { data: pub } = sb.storage.from('property-images').getPublicUrl(storagePath);
      await sb.from('property_images').insert({
        property_id: propertyId,
        url: pub.publicUrl,
        storage_path: storagePath,
        sort_order: ++order,
      });
      uploaded++;
    }
  }
  return uploaded;
}

export async function createAdminProperty(payload, files = [], ownerEmail = '') {
  const sb = getSupabase();
  if (!sb) throw new Error('Supabase client not configured');
  const record = {
    title: payload.title,
    category: payload.category,
    listing_type: 'sale',
    status: payload.status === 'sold' ? 'sold' : 'available',
    publish_state: payload.publish_state === 'published' ? 'published' : 'draft',
    featured: Boolean(payload.featured),
    price: 0,
    city: payload.city || '',
    locality: payload.locality || '',
    address: payload.address || '',
    description: payload.description || '',
    area_size: Number(payload.area_size) || 0,
    area_unit: payload.area_unit || 'sqft',
    area_sqft: toSqft(payload.area_size, payload.area_unit || 'sqft'),
    bedrooms: Math.max(0, parseInt(payload.bedrooms, 10) || 0),
    bathrooms: Math.max(0, parseInt(payload.bathrooms, 10) || 0),
    facing: payload.facing || '',
    amenities: payload.amenities || [],
    lat: payload.lat === '' || payload.lat == null ? null : Number(payload.lat),
    lng: payload.lng === '' || payload.lng == null ? null : Number(payload.lng),
    video_url: payload.video_url || '',
    internal_owner_name: payload.internal_owner_name || '',
    internal_owner_phone: payload.internal_owner_phone || '',
    internal_owner_email: payload.internal_owner_email || '',
    internal_valuation: payload.internal_valuation || '',
    internal_commission: payload.internal_commission || '',
    internal_legal_status: payload.internal_legal_status || 'Pending Review',
    internal_doc_ref: payload.internal_doc_ref || '',
    internal_notes: payload.internal_notes || '',
    owner_email: ownerEmail,
  };
  const { data, error } = await sb.from('properties').insert(record).select('id').single();
  if (error) throw new Error(error.message);
  const code = `IP-${String(data.id).padStart(4, '0')}`;
  const slug = `${slugify(record.title) || 'property'}-${code.toLowerCase()}`;
  await sb.from('properties').update({ code, slug }).eq('id', data.id);
  if (files?.length) await uploadImagesToSupabase(data.id, files);
  return { id: data.id, code, slug };
}

export async function updateAdminProperty(id, payload, files = []) {
  const sb = getSupabase();
  if (!sb) throw new Error('Supabase client not configured');
  const update = {
    title: payload.title,
    category: payload.category,
    status: payload.status === 'sold' ? 'sold' : 'available',
    publish_state: payload.publish_state === 'published' ? 'published' : 'draft',
    featured: Boolean(payload.featured),
    city: payload.city || '',
    locality: payload.locality || '',
    address: payload.address || '',
    description: payload.description || '',
    area_size: Number(payload.area_size) || 0,
    area_unit: payload.area_unit || 'sqft',
    area_sqft: toSqft(payload.area_size, payload.area_unit || 'sqft'),
    bedrooms: Math.max(0, parseInt(payload.bedrooms, 10) || 0),
    bathrooms: Math.max(0, parseInt(payload.bathrooms, 10) || 0),
    facing: payload.facing || '',
    amenities: payload.amenities || [],
    lat: payload.lat === '' || payload.lat == null ? null : Number(payload.lat),
    lng: payload.lng === '' || payload.lng == null ? null : Number(payload.lng),
    video_url: payload.video_url || '',
    internal_owner_name: payload.internal_owner_name || '',
    internal_owner_phone: payload.internal_owner_phone || '',
    internal_owner_email: payload.internal_owner_email || '',
    internal_valuation: payload.internal_valuation || '',
    internal_commission: payload.internal_commission || '',
    internal_legal_status: payload.internal_legal_status || 'Pending Review',
    internal_doc_ref: payload.internal_doc_ref || '',
    internal_notes: payload.internal_notes || '',
    updated_at: new Date().toISOString(),
  };
  const { error } = await sb.from('properties').update(update).eq('id', id);
  if (error) throw new Error(error.message);

  if (payload.delete_images?.length) {
    const { data: toDel } = await sb.from('property_images').select('*').in('id', payload.delete_images).eq('property_id', id);
    for (const im of toDel || []) {
      if (im.storage_path) await sb.storage.from('property-images').remove([im.storage_path]);
      await sb.from('property_images').delete().eq('id', im.id);
    }
  }
  if (files?.length) await uploadImagesToSupabase(id, files);
}

export async function deleteAdminProperty(id) {
  const sb = getSupabase();
  if (!sb) return;
  const { data: imgs } = await sb.from('property_images').select('storage_path').eq('property_id', id);
  const paths = (imgs || []).map((x) => x.storage_path).filter(Boolean);
  if (paths.length) await sb.storage.from('property-images').remove(paths);
  await sb.from('properties').delete().eq('id', id);
}

export async function quickAdminPropertyAction(id, action) {
  const sb = getSupabase();
  if (!sb) return;
  const { data: p } = await sb.from('properties').select('publish_state, featured, status').eq('id', id).maybeSingle();
  if (!p) return;
  if (action === 'publish') {
    await sb.from('properties').update({ publish_state: p.publish_state === 'published' ? 'draft' : 'published', updated_at: new Date().toISOString() }).eq('id', id);
  } else if (action === 'feature') {
    await sb.from('properties').update({ featured: !p.featured, updated_at: new Date().toISOString() }).eq('id', id);
  } else if (action === 'sold' || action === 'available') {
    await sb.from('properties').update({ status: action, updated_at: new Date().toISOString() }).eq('id', id);
  }
}

export async function getAdminLeads() {
  const sb = getSupabase();
  if (!sb) return [];
  const { data } = await sb.from('leads').select('*, properties(title, code)').order('created_at', { ascending: false }).limit(100);
  return data || [];
}

export async function updateAdminLeadStatus(id, status) {
  const sb = getSupabase();
  if (!sb) return;
  await sb.from('leads').update({ status, updated_at: new Date().toISOString() }).eq('id', id);
}

export async function seedDemoToSupabase(authorEmail = 'admin@infinityprop.example') {
  const sb = getSupabase();
  if (!sb) throw new Error('Supabase client not configured');
  const schema = await checkSchema();
  if (!schema.ok) throw new Error(schema.reason);

  const { count } = await sb.from('properties').select('id', { count: 'exact', head: true });
  if (count && count > 0) return { skipped: true, count };

  for (const item of SEED_DEMO_ITEMS) {
    const desc = `${item.title}. A well-positioned ${item.category.toLowerCase()} property offering verified layout details, clear access, and strong utility infrastructure.\n\nPublic specifications and measurements are reviewed by our team before publishing. Reach out to schedule an in-person visit or live video tour at a time that suits you.`;
    const { data, error } = await sb
      .from('properties')
      .insert({
        code: item.code,
        slug: item.slug,
        title: item.title,
        category: item.category,
        listing_type: 'sale',
        status: item.status,
        publish_state: 'published',
        featured: item.featured,
        price: 0,
        city: item.city,
        locality: item.locality,
        address: `${item.locality}, ${item.city}`,
        description: desc,
        area_size: item.area_size,
        area_unit: item.area_unit,
        area_sqft: toSqft(item.area_size, item.area_unit),
        bedrooms: item.bedrooms,
        bathrooms: item.bathrooms,
        facing: item.facing,
        amenities: item.amenities,
        owner_email: authorEmail,
        ...item.priv,
      })
      .select('id')
      .single();
    if (error) throw new Error(error.message);

    let order = 0;
    for (const f of item.imgs) {
      await sb.from('property_images').insert({
        property_id: data.id,
        url: `${SUPABASE_SAMPLE_BASE}/${f}`,
        storage_path: '',
        sort_order: ++order,
      });
    }
  }

  const { count: postCount } = await sb.from('posts').select('id', { count: 'exact', head: true });
  if (!postCount) {
    for (const p of SEED_POSTS) {
      await sb.from('posts').insert({ ...p, published: true, author_email: authorEmail });
    }
  }
  for (const [key, value] of Object.entries(DEFAULT_SETTINGS)) {
    await sb.from('settings').upsert({ key, value }, { onConflict: 'key' });
  }
  return { skipped: false, seeded: SEED_DEMO_ITEMS.length };
}
