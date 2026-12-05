import SiteChrome from '@/components/SiteChrome';
import { getSettings } from '@/lib/supabase';

export const dynamic = 'force-dynamic';

export default async function PrivacyPage() {
  const settings = await getSettings();
  return (
    <SiteChrome settings={settings}>
      <div className="wrap page-head"><h1>Privacy policy</h1></div>
      <div className="wrap narrow prose" style={{ paddingBottom: '3rem' }}>
        <h2>What we collect</h2>
        <p>When you send an enquiry or chat with our assistant, we collect your name, phone number, email (if provided) and your message.</p>
        <h2>How we use it</h2>
        <p>We use your details only to respond to your enquiry, share matching properties and arrange site visits. Confidential property owner records remain strictly in our Auth0-protected admin portal.</p>
        <h2>Contact</h2>
        <p>Questions: <a href={`mailto:${settings.email}`}>{settings.email}</a>.</p>
      </div>
    </SiteChrome>
  );
}
