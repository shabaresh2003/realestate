import Link from 'next/link';
import { notFound } from 'next/navigation';
import SiteChrome from '@/components/SiteChrome';
import { fmtDate } from '@/lib/domain';
import { getPublicPostBySlug, getSettings } from '@/lib/supabase';

export const dynamic = 'force-dynamic';

export default async function PostDetailPage({ params }) {
  const { slug } = await params;
  const [settings, post] = await Promise.all([getSettings(), getPublicPostBySlug(slug)]);
  if (!post) notFound();

  return (
    <SiteChrome settings={settings}>
      <article className="wrap narrow" style={{ padding: '2rem 0 3rem' }}>
        <nav className="crumbs" aria-label="Breadcrumb"><Link href="/">Home</Link> / <Link href="/blog">Guides</Link></nav>
        <h1>{post.title}</h1>
        <p className="muted small">{fmtDate(post.created_at)}</p>
        {post.cover && <img className="post-cover" src={post.cover} alt="" width="1600" height="1200" />}
        <div className="prose">
          {String(post.content || '').split(/\n{2,}/).map((b, i) => {
            if (b.startsWith('## ')) return <h2 key={i}>{b.slice(3)}</h2>;
            if (b.startsWith('- ')) return <ul key={i}>{b.split('\n').map((li, j) => <li key={j}>{li.slice(2)}</li>)}</ul>;
            return <p key={i}>{b}</p>;
          })}
        </div>
        <p style={{ marginTop: '1.5rem' }}>
          Looking for a property? <Link href="/properties">Browse listings</Link> or <Link href="/contact">talk to an advisor</Link>.
        </p>
      </article>
    </SiteChrome>
  );
}
