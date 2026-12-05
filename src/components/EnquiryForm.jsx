'use client';

import { useState } from 'react';
import { normalizePhone } from '@/lib/domain';

export default function EnquiryForm({ propertyId = '', defaultMsg = '', sourceName = 'property' }) {
  const [status, setStatus] = useState({ type: '', text: '' });
  const [busy, setBusy] = useState(false);

  async function onSubmit(e) {
    e.preventDefault();
    const form = e.currentTarget;
    setBusy(true);
    setStatus({ type: '', text: 'Sending...' });
    const fd = new FormData(form);
    const body = Object.fromEntries(fd.entries());
    try {
      const r = await fetch('/api/enquiry', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      const j = await r.json();
      setBusy(false);
      if (r.ok && j.ok) {
        setStatus({ type: 'ok', text: 'Thank you! An advisor will call you shortly.' });
        form.reset();
      } else {
        setStatus({
          type: 'err',
          text: j.errors ? Object.values(j.errors).join(' ') : j.error || 'Could not send enquiry.',
        });
      }
    } catch {
      setBusy(false);
      setStatus({ type: 'err', text: 'Network error. Please call us instead.' });
    }
  }

  return (
    <form className="enquiry" onSubmit={onSubmit} noValidate>
      <input type="hidden" name="property_id" value={propertyId} />
      <input type="hidden" name="source" value={sourceName} />
      <input type="hidden" name="ts" value={String(Date.now())} />
      <div className="hp" aria-hidden="true"><label>Website <input type="text" name="website" tabIndex={-1} autoComplete="off" /></label></div>
      <label>Your name <input name="name" required autoComplete="name" /></label>
      <label>Phone number <input name="phone" type="tel" required autoComplete="tel" placeholder="+1 555 234 5678" /></label>
      <label>Email (optional) <input name="email" type="email" autoComplete="email" /></label>
      <label>Message <textarea name="message" rows={3} defaultValue={defaultMsg} /></label>
      {status.text && <p className={`form-msg ${status.type}`}>{status.text}</p>}
      <button className="btn" type="submit" disabled={busy}>{busy ? 'Sending...' : 'Request a callback'}</button>
    </form>
  );
}
