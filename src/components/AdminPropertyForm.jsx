'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { AMENITIES, CATEGORIES, FACINGS } from '@/lib/domain';

export default function AdminPropertyForm({ property, locs }) {
  const router = useRouter();
  const p = property || {};
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState({ type: '', text: '' });
  const [selectedAmenities, setSelectedAmenities] = useState(Array.isArray(p.amenities) ? p.amenities : []);
  const [delImgs, setDelImgs] = useState([]);

  function toggleAmenity(a) {
    setSelectedAmenities((prev) => (prev.includes(a) ? prev.filter((x) => x !== a) : [...prev, a]));
  }
  function toggleDelImg(id) {
    setDelImgs((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  }

  async function onSubmit(e) {
    e.preventDefault();
    setBusy(true);
    setMsg({ type: '', text: 'Saving to Supabase...' });
    const fd = new FormData(e.currentTarget);
    fd.delete('amenities');
    selectedAmenities.forEach((a) => fd.append('amenities', a));
    fd.delete('delete_images');
    delImgs.forEach((id) => fd.append('delete_images', String(id)));

    const url = p.id ? `/api/admin/properties/${p.id}` : '/api/admin/properties';
    try {
      const r = await fetch(url, { method: 'POST', body: fd });
      const j = await r.json();
      setBusy(false);
      if (!r.ok || !j.ok) {
        setMsg({ type: 'err', text: j.error || 'Could not save property.' });
        return;
      }
      setMsg({ type: 'ok', text: p.id ? 'Changes saved to Supabase.' : 'Property created in Supabase!' });
      if (!p.id && j.id) {
        router.push(`/admin/properties/${j.id}/edit`);
      } else {
        router.refresh();
      }
    } catch {
      setBusy(false);
      setMsg({ type: 'err', text: 'Network error saving listing.' });
    }
  }

  async function onDelete() {
    if (!p.id || !confirm('Delete this property and all its photos? This cannot be undone.')) return;
    setBusy(true);
    const r = await fetch(`/api/admin/properties/${p.id}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'delete' }),
    });
    if (r.ok) router.push('/admin/properties');
    else setBusy(false);
  }

  return (
    <form onSubmit={onSubmit}>
      <div className="row-between" style={{ marginBottom: '1rem' }}>
        <div>
          <h1 style={{ fontSize: '1.7rem', marginBottom: '.2rem' }}>{p.id ? 'Edit property listing' : 'Create property listing'}</h1>
          <p className="muted" style={{ margin: 0 }}>Manage public listing details and confidential admin-only records in Supabase.</p>
        </div>
        <div style={{ display: 'flex', gap: '.5rem', flexWrap: 'wrap' }}>
          <a className="btn btn-outline btn-sm" href="#privateInfo">Jump to private info</a>
          {p.slug && <Link className="btn btn-outline btn-sm" href={`/properties/${p.slug}`} target="_blank">Preview public page</Link>}
        </div>
      </div>

      {msg.text && <div className={`flash ${msg.type}`}>{msg.text}</div>}

      <section className="panel">
        <div className="row-between">
          <h2>Public listing basics</h2>
          <span className="pill">Shown on public website</span>
        </div>
        <label>Title <input name="title" defaultValue={p.title || ''} maxLength={140} required placeholder="e.g. Modern 3BHK Residence or Prime Commercial Hub" /></label>
        {p.code && <p className="muted small">Property ID: <strong>{p.code}</strong></p>}
        <div className="grid3">
          <label>Property category
            <select name="category" defaultValue={p.category || 'Residential'}>
              {CATEGORIES.map((c) => <option value={c} key={c}>{c}</option>)}
            </select>
          </label>
          <label>Availability
            <select name="status" defaultValue={p.status || 'available'}>
              <option value="available">Available</option>
              <option value="sold">Sold</option>
            </select>
          </label>
          <label>Publish state
            <select name="publish_state" defaultValue={p.publish_state || 'published'}>
              <option value="draft">Draft (hidden)</option>
              <option value="published">Published (live)</option>
            </select>
          </label>
        </div>
        <label className="check-row"><input type="checkbox" name="featured" value="1" defaultChecked={Boolean(p.featured)} /> Show as featured on home page</label>
      </section>

      <section className="panel">
        <div className="row-between">
          <h2>General location (optional)</h2>
          <span className="pill">Shown on public website</span>
        </div>
        <div className="grid3">
          <label>City / Region <input name="city" list="cityList" defaultValue={p.city || ''} placeholder="e.g. Metro Central" /></label>
          <datalist id="cityList">{(locs?.cities || []).map((c) => <option value={c} key={c} />)}</datalist>
          <label>Area / District <input name="locality" list="locList" defaultValue={p.locality || ''} placeholder="e.g. Oakwood District" /></label>
          <datalist id="locList">{(locs?.localities || []).map((l) => <option value={l} key={l} />)}</datalist>
          <label>Public landmark / street <input name="address" defaultValue={p.address || ''} placeholder="Optional general address" /></label>
        </div>
      </section>

      <section className="panel">
        <div className="row-between">
          <h2>Specifications &amp; public description</h2>
          <span className="pill">Shown on public website</span>
        </div>
        <div className="grid3">
          <label>Area <input name="area_size" inputMode="decimal" defaultValue={p.area_size || ''} placeholder="e.g. 2400" /></label>
          <label>Area unit
            <select name="area_unit" defaultValue={p.area_unit || 'sqft'}>
              <option value="sqft">Square feet</option>
              <option value="sqyd">Square yards</option>
              <option value="gunta">Guntas</option>
              <option value="acre">Acres</option>
            </select>
          </label>
          <label>Facing
            <select name="facing" defaultValue={p.facing || ''}>
              <option value="">Not specified</option>
              {FACINGS.map((f) => <option value={f} key={f}>{f}</option>)}
            </select>
          </label>
          <label>Bedrooms <input name="bedrooms" type="number" min="0" max="20" defaultValue={p.bedrooms || ''} /></label>
          <label>Bathrooms <input name="bathrooms" type="number" min="0" max="20" defaultValue={p.bathrooms || ''} /></label>
        </div>
        <label>Public description <textarea name="description" rows={5} defaultValue={p.description || ''} placeholder="Describe layout, access, utilities, zoning highlights..." /></label>
        <fieldset>
          <legend style={{ fontWeight: 600, marginBottom: '.4rem' }}>Amenities &amp; highlights</legend>
          <div className="checks">
            {AMENITIES.map((a) => (
              <label className="check-row" key={a}>
                <input type="checkbox" checked={selectedAmenities.includes(a)} onChange={() => toggleAmenity(a)} /> {a}
              </label>
            ))}
          </div>
        </fieldset>
        <label>Video walkthrough link (YouTube) <input name="video_url" defaultValue={p.video_url || ''} placeholder="https://www.youtube.com/watch?v=..." /></label>
      </section>

      <section className="panel panel-private" id="privateInfo">
        <div className="row-between">
          <div>
            <h2>Confidential admin-only information</h2>
            <p className="muted" style={{ margin: 0 }}>Stored in Supabase for authenticated admins only. Never shown on the public website or chatbot.</p>
          </div>
          <span className="priv-badge">Private &bull; Internal Only</span>
        </div>
        <div className="grid3">
          <label>Owner / seller name <input name="internal_owner_name" defaultValue={p.internal_owner_name || ''} placeholder="Private owner contact name" /></label>
          <label>Owner direct phone <input name="internal_owner_phone" defaultValue={p.internal_owner_phone || ''} placeholder="Private phone number" /></label>
          <label>Owner email <input name="internal_owner_email" type="email" defaultValue={p.internal_owner_email || ''} placeholder="Private email" /></label>
        </div>
        <div className="grid3">
          <label>Legal verification status
            <select name="internal_legal_status" defaultValue={p.internal_legal_status || 'Pending Review'}>
              {['Pending Review', 'Verified & Clear', 'Documents Requested', 'On Hold'].map((st) => <option value={st} key={st}>{st}</option>)}
            </select>
          </label>
          <label>Document / survey ref # <input name="internal_doc_ref" defaultValue={p.internal_doc_ref || ''} placeholder="e.g. Deed #4821 / Survey 112-A" /></label>
          <label>Internal valuation / reserve <input name="internal_valuation" defaultValue={p.internal_valuation || ''} placeholder="Confidential team estimate" /></label>
        </div>
        <label>Mandate / commission terms <input name="internal_commission" defaultValue={p.internal_commission || ''} placeholder="e.g. Exclusive mandate · 2%" /></label>
        <label>Confidential internal notes <textarea name="internal_notes" rows={4} defaultValue={p.internal_notes || ''} placeholder="Key location, owner instructions, gate codes, negotiation history..." /></label>
      </section>

      <section className="panel">
        <h2>Photos (Supabase Storage)</h2>
        {p.images?.length > 0 && (
          <ul className="imglist">
            {p.images.map((im) => (
              <li key={im.id}>
                <img src={im.url} alt="" width="120" height="90" />
                <label className="check-row"><input type="checkbox" checked={delImgs.includes(im.id)} onChange={() => toggleDelImg(im.id)} /> Delete</label>
              </li>
            ))}
          </ul>
        )}
        <label>Upload photos <input type="file" name="images" accept="image/jpeg,image/png,image/webp,image/avif" multiple /></label>
      </section>

      <div className="sticky-actions">
        <button className="btn" type="submit" disabled={busy}>{busy ? 'Saving...' : 'Save property listing'}</button>
        <Link href="/admin/properties">Cancel</Link>
        {p.id && <button type="button" className="btn btn-danger btn-sm" style={{ marginLeft: 'auto' }} onClick={onDelete} disabled={busy}>Delete property</button>}
      </div>
    </form>
  );
}
