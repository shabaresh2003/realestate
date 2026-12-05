'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function AdminSeedPanel({ schemaOk, schemaError, propsCount }) {
  const router = useRouter();
  const [status, setStatus] = useState('');
  const [busy, setBusy] = useState(false);

  async function seed() {
    setBusy(true);
    setStatus('Seeding demo properties to Supabase...');
    try {
      const r = await fetch('/api/admin/seed', { method: 'POST' });
      const j = await r.json();
      setBusy(false);
      if (r.ok && j.ok) {
        setStatus(j.skipped ? `Already has ${j.count} properties.` : `Seeded ${j.seeded} properties to Supabase!`);
        router.refresh();
      } else {
        setStatus('Error: ' + (j.error || 'Could not seed'));
      }
    } catch {
      setBusy(false);
      setStatus('Network error seeding Supabase.');
    }
  }

  if (!schemaOk) {
    return (
      <div className="panel panel-private">
        <h2>Supabase Database Setup Required</h2>
        <p className="muted" style={{ margin: 0 }}>
          Tables have not been created in your Supabase project yet ({schemaError}). Run <code>supabase/schema.sql</code> in your Supabase SQL Editor, then click Seed Demo Data.
        </p>
      </div>
    );
  }

  if (propsCount === 0) {
    return (
      <div className="panel">
        <div className="row-between">
          <div>
            <h2>Database Connected (0 listings yet)</h2>
            <p className="muted" style={{ margin: 0 }}>Seed 12 sample Residential, Commercial &amp; Agriculture listings (with private admin records) into Supabase.</p>
          </div>
          <button type="button" className="btn btn-sm" onClick={seed} disabled={busy}>{busy ? 'Seeding...' : 'Seed 12 Demo Properties'}</button>
        </div>
        {status && <p className="small" style={{ fontWeight: 600 }}>{status}</p>}
      </div>
    );
  }

  return null;
}
