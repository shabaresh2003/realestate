'use client';

import { useState } from 'react';
import { areaText } from '@/lib/domain';
import { useSite } from './SiteChrome';
import EnquiryForm from './EnquiryForm';

const FACTORS = {
  sqft: [1, 'sq.ft'],
  sqyd: [9, 'sq.yd'],
  gunta: [1089, 'guntas'],
  acre: [43560, 'acres'],
};

export function PropertyGallery({ imgs, title, status }) {
  const [idx, setIdx] = useState(0);
  const [lbOpen, setLbOpen] = useState(false);
  const list = imgs?.length ? imgs : [{ id: 0, url: '/img/placeholder.svg' }];
  const current = list[idx] || list[0];

  return (
    <>
      <div className="gallery">
        <div className="g-main">
          <img src={current.url} alt={`${title}, photo ${idx + 1}`} width="1600" height="1200" onClick={() => setLbOpen(true)} />
          {status !== 'available' && <span className="badge badge-closed big">Sold</span>}
          {list.length > 1 && (
            <>
              <button type="button" className="g-arrow g-prev" onClick={() => setIdx((idx - 1 + list.length) % list.length)} aria-label="Previous photo">&lsaquo;</button>
              <button type="button" className="g-arrow g-next" onClick={() => setIdx((idx + 1) % list.length)} aria-label="Next photo">&rsaquo;</button>
              <span className="g-counter">{idx + 1} / {list.length}</span>
            </>
          )}
        </div>
        {list.length > 1 && (
          <div className="g-thumbs">
            {list.map((im, i) => (
              <button type="button" key={im.id || i} aria-current={i === idx ? 'true' : undefined} onClick={() => setIdx(i)}>
                <img src={im.url} alt="" width="120" height="90" />
              </button>
            ))}
          </div>
        )}
      </div>

      {lbOpen && (
        <div className="lightbox" role="dialog" aria-modal="true" onClick={(e) => { if (e.target === e.currentTarget) setLbOpen(false); }}>
          <button type="button" className="lb-close" onClick={() => setLbOpen(false)} aria-label="Close">&times;</button>
          <button type="button" className="lb-nav lb-prev" onClick={() => setIdx((idx - 1 + list.length) % list.length)} aria-label="Previous">&lsaquo;</button>
          <img src={current.url} alt={title} />
          <button type="button" className="lb-nav lb-next" onClick={() => setIdx((idx + 1) % list.length)} aria-label="Next">&rsaquo;</button>
        </div>
      )}
    </>
  );
}

export function DetailActions({ p }) {
  const { isSaved, toggleSave, showToast } = useSite();
  const saved = isSaved(p.id);
  return (
    <div className="detail-actions">
      <button type="button" className={`btn btn-outline btn-sm ${saved ? 'is-saved' : ''}`} onClick={() => toggleSave(p)}>
        {saved ? 'Saved in shortlist' : 'Save to shortlist'}
      </button>
      <button
        type="button"
        className="btn btn-outline btn-sm"
        onClick={() => {
          if (navigator.clipboard) navigator.clipboard.writeText(window.location.href);
          showToast('Property link copied!');
        }}
      >
        Share link
      </button>
    </div>
  );
}

export function AreaConverter({ p }) {
  const [unit, setUnit] = useState(p.area_unit || 'sqft');
  const f = FACTORS[unit] || FACTORS.sqft;
  const val = (Number(p.area_sqft) || 0) / f[0];
  const formatted = val >= 100 ? Math.round(val).toLocaleString('en-US') : String(Math.round(val * 100) / 100);
  return (
    <>
      <span>{unit === p.area_unit ? areaText(p) : `${formatted} ${f[1]}`}</span>
      <div className="unit-switch" role="group" aria-label="Convert area unit">
        {Object.keys(FACTORS).map((u) => (
          <button type="button" key={u} className={`u-btn ${unit === u ? 'active' : ''}`} onClick={() => setUnit(u)}>{FACTORS[u][1]}</button>
        ))}
      </div>
    </>
  );
}

export function TourSideCard({ p, settings }) {
  const { showToast } = useSite();
  const [tour, setTour] = useState('Site Visit');
  const telHref = `tel:${String(settings.phone || '').replace(/[^\d+]/g, '')}`;
  const waHref = `https://wa.me/${settings.whatsapp}?text=${encodeURIComponent(`Hi, I am interested in ${p.title} (${p.code}).`)}`;

  return (
    <aside className="detail-side">
      <div className="side-card">
        <div className="side-head">
          <span className="pill-code">{p.code}</span>
          <span className={`status-dot ${p.status === 'available' ? 'is-open' : 'is-sold'}`}>
            {p.status === 'available' ? 'Available for tours' : 'Sold'}
          </span>
        </div>
        <h2 className="side-title">Schedule a guided tour</h2>
        <p className="muted small">Walk the site in person or join a live video tour with our property advisor.</p>
        <div className="tour-toggle" role="group">
          {['Site Visit', 'Live Video Tour'].map((t) => (
            <button type="button" key={t} className={`t-btn ${tour === t ? 'active' : ''}`} onClick={() => { setTour(t); showToast(`Selected: ${t}`); }}>
              {t === 'Site Visit' ? 'In-Person Visit' : 'Live Video Tour'}
            </button>
          ))}
        </div>
        <p className="cta-stack">
          <a className="btn btn-block" href={telHref}>Call {settings.phone}</a>
          <a className="btn btn-wa btn-block" href={waHref} target="_blank" rel="noopener">WhatsApp about this property</a>
        </p>
        <h3 className="side-h">Request a callback</h3>
        <EnquiryForm propertyId={p.id} defaultMsg={`[${tour}] I am interested in ${p.title} (${p.code}). Please share details.`} />
      </div>
    </aside>
  );
}
