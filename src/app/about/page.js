import Link from 'next/link';
import SiteChrome from '@/components/SiteChrome';
import { getSettings } from '@/lib/supabase';

export const dynamic = 'force-dynamic';

export default async function AboutPage() {
  const settings = await getSettings();
  return (
    <SiteChrome settings={settings}>
      <div className="wrap page-head"><h1>About {settings.site_name}</h1></div>
      <div className="wrap narrow prose" style={{ paddingBottom: '3rem' }}>
        {String(settings.about_text || '').split(/\n{2,}/).map((p, i) => <p key={i}>{p}</p>)}
        <p><Link className="btn" href="/contact">Talk to us</Link></p>
      </div>
    </SiteChrome>
  );
}
