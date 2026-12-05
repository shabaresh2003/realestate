'use client';

import Link from 'next/link';
import { areaText } from '@/lib/domain';
import { useSite } from './SiteChrome';

export default function PropertyCard({ p }) {
  const { isSaved, toggleSave, openQuickView } = useSite();
  const saved = isSaved(p.id);
  const locText = [p.locality, p.city].filter(Boolean).join(', ');

  return (
    <article className="card prop-card">
      <div className="card-media">
        <Link className="card-img" href={`/properties/${p.slug}`} tabIndex={-1} aria-hidden="true">
          <img src={p.cover || '/img/placeholder.svg'} alt={p.title} loading="lazy" width="640" height="480" />
        </Link>
        <span className="badge badge-type">{p.category}</span>
        {p.status !== 'available' ? (
          <span className="badge badge-closed">Sold</span>
        ) : p.featured ? (
          <span className="badge badge-feat">Featured</span>
        ) : null}
        <button
          type="button"
          className={`save-btn ${saved ? 'is-saved' : ''}`}
          aria-label={`Save ${p.title} to shortlist`}
          aria-pressed={saved}
          onClick={() => toggleSave(p)}
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>
        </button>
      </div>
      <div className="card-body">
        <div className="card-eyebrow">
          <span className="pill-code">{p.code}</span>
          {p.facing ? <span className="pill-facing">{p.facing} Facing</span> : null}
        </div>
        <h3><Link href={`/properties/${p.slug}`}>{p.title}</Link></h3>
        <p className="loc">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>
          <span>{locText || p.category}</span>
        </p>
        <ul className="specs">
          {p.bedrooms ? <li><strong>{p.bedrooms}</strong> BHK</li> : null}
          {p.bathrooms ? <li><strong>{p.bathrooms}</strong> Bath</li> : null}
          {p.area_size ? <li><strong>{areaText(p)}</strong></li> : null}
        </ul>
        <div className="card-foot">
          <button type="button" className="quick-btn" onClick={() => openQuickView(p)}>Quick preview</button>
          <Link className="card-link" href={`/properties/${p.slug}`}>Explore &rarr;</Link>
        </div>
      </div>
    </article>
  );
}
