import SiteChrome from '@/components/SiteChrome';
import EnquiryForm from '@/components/EnquiryForm';
import { getSettings } from '@/lib/supabase';

export const dynamic = 'force-dynamic';

export default async function ContactPage() {
  const settings = await getSettings();
  const telHref = `tel:${String(settings.phone || '').replace(/[^\d+]/g, '')}`;
  const waHref = `https://wa.me/${settings.whatsapp}?text=${encodeURIComponent('Hi, I have an enquiry.')}`;

  return (
    <SiteChrome settings={settings}>
      <div className="wrap page-head">
        <h1>Contact us</h1>
        <p className="muted intro">Call, message on WhatsApp or leave your details and we will call you back.</p>
      </div>
      <div className="wrap two-col" style={{ paddingBottom: '3rem' }}>
        <div><EnquiryForm sourceName="contact" /></div>
        <div>
          <address className="side-card" style={{ fontStyle: 'normal' }}>
            <p><strong>{settings.site_name}</strong></p>
            <p>{settings.address}</p>
            <p>Phone: <a href={telHref}>{settings.phone}</a></p>
            <p>Email: <a href={`mailto:${settings.email}`}>{settings.email}</a></p>
            <p>{settings.office_hours}</p>
            <p><a className="btn btn-wa" href={waHref} target="_blank" rel="noopener">Chat on WhatsApp</a></p>
          </address>
        </div>
      </div>
    </SiteChrome>
  );
}
