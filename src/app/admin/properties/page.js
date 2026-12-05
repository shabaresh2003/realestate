import Link from 'next/link';
import AdminShell from '@/components/AdminShell';
import AdminPropertiesClient from '@/components/AdminPropertiesClient';
import { getAdminProperties } from '@/lib/supabase';

export const dynamic = 'force-dynamic';

export default async function AdminPropertiesPage({ searchParams }) {
  const sp = await searchParams;
  const q = String(sp.q || '').trim();
  const state = ['published', 'draft'].includes(sp.state) ? sp.state : '';
  const status = ['available', 'sold'].includes(sp.status) ? sp.status : '';
  const res = await getAdminProperties({ q, state, status });

  return (
    <AdminShell activePath="/admin/properties">
      <div className="row-between" style={{ marginBottom: '1rem' }}>
        <h1 style={{ fontSize: '1.7rem', margin: 0 }}>Properties</h1>
        <Link className="btn btn-sm" href="/admin/properties/new">+ Create Property</Link>
      </div>

      <form method="get" style={{ display: 'flex', gap: '.6rem', flexWrap: 'wrap', marginBottom: '1rem' }}>
        <input name="q" defaultValue={q} placeholder="Search title, ID, area" style={{ width: 'auto', minWidth: 200 }} />
        <select name="state" defaultValue={state} style={{ width: 'auto' }}>
          <option value="">All states</option>
          <option value="published">Published</option>
          <option value="draft">Draft</option>
        </select>
        <select name="status" defaultValue={status} style={{ width: 'auto' }}>
          <option value="">Any availability</option>
          <option value="available">Available</option>
          <option value="sold">Sold</option>
        </select>
        <button className="btn btn-sm" type="submit">Filter</button>
      </form>

      {res.rows.length ? (
        <AdminPropertiesClient rows={res.rows} />
      ) : (
        <div className="panel">
          <p className="muted" style={{ margin: 0 }}>
            No properties found in Supabase yet. <Link href="/admin/properties/new">Create your first property</Link> or seed demo data from the <Link href="/admin">Dashboard</Link>.
          </p>
        </div>
      )}
    </AdminShell>
  );
}
