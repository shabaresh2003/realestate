import Link from 'next/link';
import SiteChrome from '@/components/SiteChrome';
import ListingsClient from '@/components/ListingsClient';
import { AMENITIES, CATEGORIES, FACINGS, toSqft } from '@/lib/domain';
import { getDistinctLocations, getSettings, searchPublicProperties } from '@/lib/supabase';

export const dynamic = 'force-dynamic';

export default async function PropertiesPage({ searchParams }) {
  const sp = await searchParams;
  const arr = (v) => (Array.isArray(v) ? v : v ? [v] : []).filter((x) => AMENITIES.includes(x));
  const f = {
    q: String(sp.q || '').trim().slice(0, 80),
    location: String(sp.location || '').trim().slice(0, 80),
    city: String(sp.city || '').trim().slice(0, 60),
    category: CATEGORIES.includes(sp.category) ? sp.category : '',
    status: ['available', 'sold'].includes(sp.status) ? sp.status : '',
    facing: FACINGS.includes(sp.facing) ? sp.facing : '',
    minArea: parseInt(sp.min_area, 10) || 0,
    maxArea: parseInt(sp.max_area, 10) || 0,
    beds: parseInt(sp.beds, 10) || 0,
    amenities: arr(sp.amenities),
    sort: ['newest', 'area_desc', 'popular'].includes(sp.sort) ? sp.sort : 'newest',
    page: Math.max(1, parseInt(sp.page, 10) || 1),
  };

  const [settings, result, locs] = await Promise.all([
    getSettings(),
    searchPublicProperties({ ...f, minArea: f.minArea ? toSqft(f.minArea, 'sqft') : 0, maxArea: f.maxArea ? toSqft(f.maxArea, 'sqft') : 0, perPage: 12 }),
    getDistinctLocations(),
  ]);

  const quickCats = ['Residential', 'Commercial', 'Agriculture', 'Apartment', 'Villa', 'Plot', 'Farm House', 'Industrial'];

  return (
    <SiteChrome settings={settings}>
      <div className="wrap page-head">
        <nav className="crumbs" aria-label="Breadcrumb">
          <Link href="/">Home</Link> / {f.category ? <><Link href="/properties">Properties</Link> / {f.category}</> : 'Properties'}
        </nav>
        <h1>{f.category ? `${f.category} properties` : 'Explore verified properties'}</h1>
        <div className="city-switcher">
          <Link className={`chip ${!f.category ? 'active' : ''}`} href="/properties">All Properties</Link>
          {quickCats.map((cat) => (
            <Link key={cat} className={`chip ${f.category === cat ? 'active' : ''}`} href={`/properties?category=${encodeURIComponent(cat)}`}>{cat}</Link>
          ))}
        </div>
      </div>

      <div className="wrap list-layout">
        <form className="filters" method="get" action="/properties">
          <details open>
            <summary>Filter properties</summary>
            <label>Keyword or Property ID <input name="q" defaultValue={f.q} placeholder="e.g. gated, IP-0001" /></label>
            <label>Property category
              <select name="category" defaultValue={f.category}>
                <option value="">All categories</option>
                {CATEGORIES.map((c) => <option value={c} key={c}>{c}</option>)}
              </select>
            </label>
            {locs.cities.length > 0 && (
              <label>City / Region
                <select name="city" defaultValue={f.city}>
                  <option value="">All areas</option>
                  {locs.cities.map((c) => <option value={c} key={c}>{c}</option>)}
                </select>
              </label>
            )}
            <label>Location or area keyword <input name="location" defaultValue={f.location} placeholder="Any area, street, or district" /></label>
            <label>Facing
              <select name="facing" defaultValue={f.facing}>
                <option value="">Any facing</option>
                {FACINGS.map((fc) => <option value={fc} key={fc}>{fc}</option>)}
              </select>
            </label>
            <label>Availability
              <select name="status" defaultValue={f.status}>
                <option value="">All</option>
                <option value="available">Available</option>
                <option value="sold">Sold</option>
              </select>
            </label>
            <div className="two">
              <label>Min area (sq.ft) <input name="min_area" inputMode="numeric" defaultValue={f.minArea || ''} placeholder="0" /></label>
              <label>Max area (sq.ft) <input name="max_area" inputMode="numeric" defaultValue={f.maxArea || ''} placeholder="Any" /></label>
            </div>
            <label>Bedrooms
              <select name="beds" defaultValue={f.beds || ''}>
                <option value="">Any</option>
                {[1, 2, 3, 4, 5].map((n) => <option value={n} key={n}>{n}+ BHK</option>)}
              </select>
            </label>
            <fieldset>
              <legend>Amenities</legend>
              {AMENITIES.map((a) => (
                <label className="check" key={a}>
                  <input type="checkbox" name="amenities" value={a} defaultChecked={f.amenities.includes(a)} /> {a}
                </label>
              ))}
            </fieldset>
            <button className="btn btn-block" type="submit">Apply filters</button>
            <Link className="reset" href="/properties">Clear all</Link>
          </details>
        </form>

        <ListingsClient rows={result.rows} total={result.total} sort={f.sort} currentParams={sp} />
      </div>
    </SiteChrome>
  );
}
