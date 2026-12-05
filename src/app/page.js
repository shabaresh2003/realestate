import Link from 'next/link';
import SiteChrome from '@/components/SiteChrome';
import { CtaChatButton, FeaturedShowcase, SectorAndJourney } from '@/components/HomeInteractive';
import { FACINGS } from '@/lib/domain';
import { getCategoryCounts, getDistinctLocations, getPublicPosts, getSettings, searchPublicProperties } from '@/lib/supabase';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const [settings, featuredRes, latestRes, catCounts, locs, postsRes] = await Promise.all([
    getSettings(),
    searchPublicProperties({ featured: true, status: 'available', perPage: 6 }),
    searchPublicProperties({ status: 'available', perPage: 6 }),
    getCategoryCounts(),
    getDistinctLocations(),
    getPublicPosts(1),
  ]);

  const featured = featuredRes.rows.length ? featuredRes.rows : latestRes.rows;
  const totalAvailable = latestRes.total;
  const posts = postsRes.posts.slice(0, 3);
  const telHref = `tel:${String(settings.phone || '').replace(/[^\d+]/g, '')}`;
  const waHref = `https://wa.me/${settings.whatsapp}?text=${encodeURIComponent('Hi, I am looking for a property.')}`;

  const sectors = [
    { name: 'Residential', sub: 'Apartments, villas, independent homes & residential plots', img: '/img/samples/villa.webp' },
    { name: 'Commercial', sub: 'Retail showrooms, offices, business hubs & industrial spaces', img: '/img/samples/commercial.webp' },
    { name: 'Agriculture', sub: 'Fertile farmland, orchards, acreage & countryside farm houses', img: '/img/samples/farmland.webp' },
  ];

  return (
    <SiteChrome settings={settings}>
      <section className="hero">
        <div className="hero-bg" aria-hidden="true" />
        <div className="hero-geo" aria-hidden="true" />
        <div className="wrap hero-grid">
          <div className="hero-copy">
            <div className="hero-badges">
              <span className="hero-pill">Residential &bull; Commercial &bull; Agriculture</span>
              <span className="hero-pill">Live Video &amp; Guided Site Tours</span>
            </div>
            <h1>Discover verified residential, commercial &amp; agricultural spaces</h1>
            <p className="lead">Browse homes, villas, offices, retail spaces, open plots and fertile farmland. Every listing is internally reviewed before it goes live.</p>
            <div className="hero-stats">
              <div><strong>{totalAvailable}+</strong><span>Verified listings</span></div>
              <div><strong>3 Sectors</strong><span>Residential · Commercial · Agriculture</span></div>
              <div><strong>100%</strong><span>Guided tours</span></div>
            </div>
          </div>

          <form className="search-card" action="/properties" method="get" role="search">
            <div className="search-card-head">
              <h2>Find your property</h2>
              <span className="muted small">Filter by sector, area, bedrooms &amp; orientation</span>
            </div>
            <div className="seg" role="radiogroup" aria-label="Property sector">
              <label><input type="radio" name="category" value="" defaultChecked /><span>All</span></label>
              <label><input type="radio" name="category" value="Residential" /><span>Residential</span></label>
              <label><input type="radio" name="category" value="Commercial" /><span>Commercial</span></label>
              <label><input type="radio" name="category" value="Agriculture" /><span>Agriculture</span></label>
            </div>
            <label>Keyword or area
              <input name="location" list="locList" placeholder="Search by area, city, or region" autoComplete="off" />
            </label>
            <div className="quick-locs">
              <span className="small muted">Popular types:</span>
              <Link className="mini-pill" href="/properties?category=Apartment">Apartments</Link>
              <Link className="mini-pill" href="/properties?category=Villa">Villas</Link>
              <Link className="mini-pill" href="/properties?category=Plot">Plots</Link>
              <Link className="mini-pill" href="/properties?category=Farm+House">Farm Houses</Link>
            </div>
            <datalist id="locList">
              {(locs.cities || []).map((c) => <option value={c} key={c} />)}
              {(locs.localities || []).map((l) => <option value={l} key={l} />)}
            </datalist>
            <div className="two">
              <label>Bedrooms
                <select name="beds">
                  <option value="">Any BHK</option>
                  <option value="2">2+ BHK</option>
                  <option value="3">3+ BHK</option>
                  <option value="4">4+ BHK</option>
                </select>
              </label>
              <label>Facing
                <select name="facing">
                  <option value="">Any facing</option>
                  {FACINGS.map((fc) => <option value={fc} key={fc}>{fc}</option>)}
                </select>
              </label>
            </div>
            <button className="btn btn-block" type="submit">Explore properties &rarr;</button>
          </form>
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <div className="sec-head">
            <div>
              <h2>Explore by sector</h2>
              <p className="muted">Select a category to browse verified listings tailored to your goals</p>
            </div>
            <Link href="/properties">Browse all listings &rarr;</Link>
          </div>
          <div className="sectors">
            {sectors.map((s) => (
              <Link className="sector-card" key={s.name} href={`/properties?category=${encodeURIComponent(s.name)}`} style={{ '--sector-bg': `url('${s.img}')` }}>
                <span className="sector-badge">{catCounts[s.name] || 0} available</span>
                <span className="sector-name">{s.name}</span>
                <span className="sector-desc">{s.sub}</span>
                <span className="sector-cta">Explore {s.name} &rarr;</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <FeaturedShowcase featured={featured} />

      <SectorAndJourney />

      {posts.length > 0 && (
        <section className="section section-tint">
          <div className="wrap">
            <div className="sec-head">
              <div><h2>Property guides &amp; checklists</h2><p className="muted">Clear, practical reading before you visit a property</p></div>
              <Link href="/blog">All articles &rarr;</Link>
            </div>
            <div className="grid">
              {posts.map((post) => (
                <article className="card post-card" key={post.id || post.slug}>
                  {post.cover && (
                    <Link className="card-img" href={`/blog/${post.slug}`} tabIndex={-1} aria-hidden="true">
                      <img src={post.cover} alt="" loading="lazy" width="640" height="480" />
                    </Link>
                  )}
                  <div className="card-body">
                    <h3><Link href={`/blog/${post.slug}`}>{post.title}</Link></h3>
                    <p className="muted">{post.excerpt}</p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
      )}

      <section className="cta-band">
        <div className="wrap">
          <h2>Not sure where to start?</h2>
          <p>Tell us whether you need a residential home, commercial space, or agricultural land. Our advisor will shortlist options and arrange a tour.</p>
          <p className="cta-row">
            <a className="btn btn-light" href={waHref} target="_blank" rel="noopener">Message on WhatsApp</a>
            <a className="btn btn-ghost" href={telHref}>Call {settings.phone}</a>
            <CtaChatButton />
          </p>
        </div>
      </section>
    </SiteChrome>
  );
}
