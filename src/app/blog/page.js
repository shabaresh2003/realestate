import Link from 'next/link';
import SiteChrome from '@/components/SiteChrome';
import { fmtDate } from '@/lib/domain';
import { getPublicPosts, getSettings } from '@/lib/supabase';

export const dynamic = 'force-dynamic';

export default async function BlogPage() {
  const [settings, res] = await Promise.all([getSettings(), getPublicPosts(1)]);

  return (
    <SiteChrome settings={settings}>
      <div className="wrap page-head"><h1>Property guides &amp; buyer resources</h1></div>
      <div className="wrap" style={{ paddingBottom: '3rem' }}>
        <div className="grid">
          {res.posts.map((post) => (
            <article className="card post-card" key={post.id || post.slug}>
              {post.cover && (
                <Link className="card-img" href={`/blog/${post.slug}`} tabIndex={-1} aria-hidden="true">
                  <img src={post.cover} alt="" width="640" height="480" />
                </Link>
              )}
              <div className="card-body">
                <p className="muted small">{fmtDate(post.created_at)}</p>
                <h2 className="h3"><Link href={`/blog/${post.slug}`}>{post.title}</Link></h2>
                <p className="muted">{post.excerpt}</p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </SiteChrome>
  );
}
