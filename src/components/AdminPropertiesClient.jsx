'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function AdminPropertiesClient({ rows }) {
  const router = useRouter();
  const [busyId, setBusyId] = useState(null);

  async function quickAction(id, action) {
    setBusyId(id);
    await fetch(`/api/admin/properties/${id}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action }),
    });
    setBusyId(null);
    router.refresh();
  }

  return (
    <div className="table-wrap">
      <table className="tbl">
        <thead>
          <tr><th></th><th>Property</th><th>Category</th><th>Private info</th><th>State</th><th>Availability</th><th>Views</th><th>Actions</th></tr>
        </thead>
        <tbody>
          {rows.map((p) => {
            const hasPriv = p.internal_owner_name || p.internal_owner_phone || p.internal_notes || p.internal_doc_ref || p.internal_valuation;
            return (
              <tr key={p.id}>
                <td><img className="thumb" src={p.cover || '/img/placeholder.svg'} alt="" width="64" height="48" /></td>
                <td>
                  <Link href={`/admin/properties/${p.id}/edit`}><strong>{p.title}</strong></Link><br />
                  <small className="muted">{p.code}{p.locality || p.city ? ` · ${[p.locality, p.city].filter(Boolean).join(', ')}` : ''}{p.featured ? ' · Featured' : ''}</small>
                </td>
                <td>{p.category}</td>
                <td>
                  <Link href={`/admin/properties/${p.id}/edit#privateInfo`} className={`pill ${hasPriv ? 'pill-priv' : ''}`}>
                    {hasPriv ? 'Private record' : 'Add private info'}
                  </Link>
                </td>
                <td><span className={`pill ${p.publish_state === 'published' ? 'pill-ok' : 'pill-warn'}`}>{p.publish_state}</span></td>
                <td>{p.status}</td>
                <td>{p.views}</td>
                <td style={{ display: 'flex', flexWrap: 'wrap', gap: '.5rem' }}>
                  <button type="button" className="link" style={{ background: 'none', border: 0, color: 'var(--teal-d)', textDecoration: 'underline', cursor: 'pointer', padding: 0 }} disabled={busyId === p.id} onClick={() => quickAction(p.id, 'publish')}>
                    {p.publish_state === 'published' ? 'Unpublish' : 'Publish'}
                  </button>
                  <button type="button" className="link" style={{ background: 'none', border: 0, color: 'var(--teal-d)', textDecoration: 'underline', cursor: 'pointer', padding: 0 }} disabled={busyId === p.id} onClick={() => quickAction(p.id, 'feature')}>
                    {p.featured ? 'Unfeature' : 'Feature'}
                  </button>
                  <button type="button" className="link" style={{ background: 'none', border: 0, color: 'var(--teal-d)', textDecoration: 'underline', cursor: 'pointer', padding: 0 }} disabled={busyId === p.id} onClick={() => quickAction(p.id, p.status === 'sold' ? 'available' : 'sold')}>
                    {p.status === 'sold' ? 'Mark available' : 'Mark sold'}
                  </button>
                  <Link href={`/admin/properties/${p.id}/edit#privateInfo`}>Private info</Link>
                  <Link href={`/properties/${p.slug}`} target="_blank">View</Link>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
