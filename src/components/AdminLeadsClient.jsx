'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { LEAD_STATUSES } from '@/lib/domain';

export default function AdminLeadsClient({ leads }) {
  const router = useRouter();
  const [busyId, setBusyId] = useState(null);

  async function onStatusChange(id, status) {
    setBusyId(id);
    await fetch(`/api/admin/leads/${id}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status }),
    });
    setBusyId(null);
    router.refresh();
  }

  return (
    <div className="table-wrap">
      <table className="tbl">
        <thead>
          <tr><th>Name</th><th>Phone</th><th>Source</th><th>Property</th><th>Message</th><th>Status</th></tr>
        </thead>
        <tbody>
          {leads.map((l) => (
            <tr key={l.id}>
              <td><strong>{l.name}</strong><br /><small className="muted">{l.email || ''}</small></td>
              <td><a href={`tel:${l.phone}`}>{l.phone}</a></td>
              <td>{l.source}</td>
              <td>{l.properties ? `${l.properties.code} · ${l.properties.title}` : 'General'}</td>
              <td style={{ maxWidth: 280 }}>{l.message}</td>
              <td>
                <select value={l.status} disabled={busyId === l.id} onChange={(e) => onStatusChange(l.id, e.target.value)} style={{ width: 'auto' }}>
                  {Object.entries(LEAD_STATUSES).map(([k, label]) => <option value={k} key={k}>{label}</option>)}
                </select>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
