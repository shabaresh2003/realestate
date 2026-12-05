'use client';

import { useState } from 'react';
import PropertyCard from './PropertyCard';

export default function ListingsClient({ rows, total, sort, currentParams }) {
  const [viewMode, setViewMode] = useState('grid');

  return (
    <section>
      <div className="result-bar">
        <p><strong>{total}</strong> {total === 1 ? 'property' : 'properties'} found</p>
        <div className="result-controls">
          <div className="view-toggle" role="group" aria-label="Layout toggle">
            <button type="button" className={`vt-btn ${viewMode === 'grid' ? 'active' : ''}`} onClick={() => setViewMode('grid')}>Grid</button>
            <button type="button" className={`vt-btn ${viewMode === 'list' ? 'active' : ''}`} onClick={() => setViewMode('list')}>List</button>
          </div>
          <form method="get" className="sort" action="/properties">
            {Object.entries(currentParams || {}).map(([k, v]) => (
              k !== 'sort' && v ? <input type="hidden" name={k} value={v} key={k} /> : null
            ))}
            <label>Sort by{' '}
              <select name="sort" defaultValue={sort} onChange={(e) => e.currentTarget.form.submit()}>
                <option value="newest">Newest</option>
                <option value="area_desc">Largest area</option>
                <option value="popular">Most viewed</option>
              </select>
            </label>
          </form>
        </div>
      </div>
      {rows.length ? (
        <div className={`grid grid-2 ${viewMode === 'list' ? 'is-list' : ''}`}>
          {rows.map((p) => <PropertyCard p={p} key={p.id} />)}
        </div>
      ) : (
        <div className="empty">
          <h2>No properties match these filters</h2>
          <p>Try adjusting your category, area, or size filters.</p>
        </div>
      )}
    </section>
  );
}
