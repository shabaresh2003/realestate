import SiteChrome from '@/components/SiteChrome';
import { getSettings } from '@/lib/supabase';

export const dynamic = 'force-dynamic';

export default async function TermsPage() {
  const settings = await getSettings();
  return (
    <SiteChrome settings={settings}>
      <div className="wrap page-head"><h1>Terms and conditions</h1></div>
      <div className="wrap narrow prose" style={{ paddingBottom: '3rem' }}>
        <h2>Listings</h2>
        <p>Property details, photos and availability are provided for informational purposes and may change without notice.</p>
        <h2>Verification</h2>
        <p>Please verify title, zoning approvals, measurements and all documents independently before making any commitment.</p>
        <h2>Contact</h2>
        <p>Questions about these terms: <a href={`mailto:${settings.email}`}>{settings.email}</a>.</p>
      </div>
    </SiteChrome>
  );
}
