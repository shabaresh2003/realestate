import Link from 'next/link';
import { notFound } from 'next/navigation';
import SiteChrome from '@/components/SiteChrome';
import PropertyCard from '@/components/PropertyCard';
import { AreaConverter, DetailActions, PropertyGallery, TourSideCard } from '@/components/DetailClient';
import { areaText, youtubeEmbed } from '@/lib/domain';
import { getPublicPropertyBySlug, getSettings, getSimilarProperties, incrementPropertyViews } from '@/lib/supabase';
import { auth0 } from '@/lib/auth0';

export const dynamic = 'force-dynamic';

export default async function PropertyDetailPage({ params }) {
  const { slug } = await params;
  const session = await auth0.getSession().catch(() => null);
  const p = await getPublicPropertyBySlug(slug, Boolean(session));
  if (!p) notFound();

  if (!session && p.id) incrementPropertyViews(p.id).catch(() => {});

  const [settings, similar] = await Promise.all([
    getSettings(),
    getSimilarProperties(p, 3),
  ]);

  const imgs = p.images || [];
  const amenities = Array.isArray(p.amenities) ? p.amenities : [];
  const embed = youtubeEmbed(p.video_url);
  const locText = [p.locality, p.city].filter(Boolean).join(', ');

  return (
    <SiteChrome settings={settings}>
      {session && p.publish_state !== 'published' && (
        <div className="flash warn" style={{ textAlign: 'center', margin: 0 }}>
          Draft preview (only signed-in admins can see this). <Link href={`/admin/properties/${p.id}/edit`}>Back to editor</Link>
        </div>
      )}
      <div className="wrap page-head">
        <nav className="crumbs" aria-label="Breadcrumb">
          <Link href="/">Home</Link> / <Link href="/properties">Properties</Link> / <Link href={`/properties?category=${encodeURIComponent(p.category)}`}>{p.category}</Link> / {p.code}
        </nav>
      </div>

      <div className="wrap detail">
        <div className="detail-main">
          <PropertyGallery imgs={imgs} title={p.title} status={p.status} />

          <div className="title-row">
            <div>
              <div className="card-eyebrow">
                <span className="pill-code">{p.code}</span>
                <span className="pill-cat">{p.category}</span>
                {p.facing && <span className="pill-facing">{p.facing} Facing</span>}
              </div>
              <h1>{p.title}</h1>
              {locText && <p className="loc">{locText}</p>}
            </div>
            <DetailActions p={{ ...p, cover: imgs[0]?.url || '/img/placeholder.svg' }} />
          </div>

          {p.area_sqft > 0 && (
            <div className="highlight-strip">
              {p.bedrooms > 0 && <div><span>Bedrooms</span><strong>{p.bedrooms} BHK</strong></div>}
              {p.bathrooms > 0 && <div><span>Bathrooms</span><strong>{p.bathrooms}</strong></div>}
              <div><span>Area</span><strong>{areaText(p)}</strong></div>
              {p.facing && <div><span>Facing</span><strong>{p.facing}</strong></div>}
            </div>
          )}

          <h2>Overview</h2>
          <table className="facts">
            <tbody>
              <tr><th>Property ID</th><td>{p.code}</td></tr>
              <tr><th>Category</th><td>{p.category}</td></tr>
              <tr><th>Status</th><td>{p.status.charAt(0).toUpperCase() + p.status.slice(1)}</td></tr>
              {p.area_size > 0 && <tr><th>Area</th><td><AreaConverter p={p} /></td></tr>}
              {p.bedrooms > 0 && <tr><th>Bedrooms</th><td>{p.bedrooms}</td></tr>}
              {p.bathrooms > 0 && <tr><th>Bathrooms</th><td>{p.bathrooms}</td></tr>}
              {p.facing && <tr><th>Facing</th><td>{p.facing}</td></tr>}
              {(p.address || locText) && <tr><th>Location</th><td>{[p.address, p.locality, p.city].filter(Boolean).join(', ')}</td></tr>}
            </tbody>
          </table>

          {p.description && (
            <>
              <h2>About this property</h2>
              <div className="prose">
                {p.description.split(/\n{2,}/).map((para, i) => <p key={i}>{para}</p>)}
              </div>
            </>
          )}

          {amenities.length > 0 && (
            <>
              <h2>Highlights &amp; Amenities</h2>
              <ul className="amen">
                {amenities.map((a) => <li key={a}>{a}</li>)}
              </ul>
            </>
          )}

          {embed && (
            <>
              <h2>Video walkthrough</h2>
              <div className="video" style={{ aspectRatio: '16/9', borderRadius: 12, overflow: 'hidden', marginBottom: 16 }}>
                <iframe src={embed} title={`Video walkthrough of ${p.title}`} allowFullScreen style={{ width: '100%', height: '100%', border: 0 }} />
              </div>
            </>
          )}
        </div>

        <TourSideCard p={p} settings={settings} />
      </div>

      {similar.length > 0 && (
        <section className="section section-tint">
          <div className="wrap">
            <h2>Similar properties</h2>
            <div className="grid">
              {similar.map((s) => <PropertyCard p={s} key={s.id} />)}
            </div>
          </div>
        </section>
      )}
    </SiteChrome>
  );
}
