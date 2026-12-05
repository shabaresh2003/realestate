'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { areaText, plain } from '@/lib/domain';

const SiteContext = createContext(null);
export function useSite() {
  return useContext(SiteContext);
}

const STORAGE_KEY = 'ip_shortlist_v1';

export default function SiteChrome({ settings, children }) {
  const pathname = usePathname();
  const [navOpen, setNavOpen] = useState(false);
  const [saved, setSaved] = useState([]);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [quickProp, setQuickProp] = useState(null);
  const [toast, setToast] = useState('');
  const [chatOpen, setChatOpen] = useState(false);
  const [chatStarted, setChatStarted] = useState(false);
  const [chatMsgs, setChatMsgs] = useState([]);
  const [chatOpts, setChatOpts] = useState([]);
  const [chatCtx, setChatCtx] = useState({});
  const [chatInput, setChatInput] = useState('');
  const [chatBusy, setChatBusy] = useState(false);

  useEffect(() => {
    try {
      setSaved(JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]'));
    } catch {}
  }, []);

  function showToast(msg) {
    setToast(msg);
    setTimeout(() => setToast(''), 2400);
  }

  function persistSaved(next) {
    setSaved(next);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {}
  }

  function isSaved(id) {
    return saved.some((x) => String(x.id) === String(id));
  }

  function toggleSave(prop) {
    const exists = isSaved(prop.id);
    if (exists) {
      persistSaved(saved.filter((x) => String(x.id) !== String(prop.id)));
      showToast('Removed from shortlist');
    } else {
      const item = {
        id: prop.id,
        title: prop.title,
        slug: prop.slug,
        code: prop.code,
        loc: [prop.locality, prop.city].filter(Boolean).join(', '),
        img: prop.cover || '/img/placeholder.svg',
      };
      persistSaved([item, ...saved]);
      showToast('Saved to shortlist!');
    }
  }

  async function sendChat(text) {
    if (text) setChatMsgs((m) => [...m, { who: 'me', text }]);
    setChatInput('');
    setChatOpts([]);
    setChatBusy(true);
    try {
      const r = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: text || '', ctx: chatCtx }),
      });
      const j = await r.json();
      setChatBusy(false);
      if (!j.ok) {
        setChatMsgs((m) => [...m, { who: 'bot', text: j.error || 'Chat is unavailable.' }]);
        return;
      }
      setChatCtx(j.ctx || {});
      const additions = [];
      (j.messages || []).forEach((t) => additions.push({ who: 'bot', text: t }));
      if (j.properties?.length) additions.push({ who: 'cards', items: j.properties, viewAll: j.viewAll });
      setChatMsgs((m) => [...m, ...additions]);
      setChatOpts(j.options || []);
    } catch {
      setChatBusy(false);
      setChatMsgs((m) => [...m, { who: 'bot', text: 'Could not reach server. Please call us instead.' }]);
    }
  }

  function openChat() {
    setChatOpen(true);
    if (!chatStarted) {
      setChatStarted(true);
      sendChat('');
    }
  }

  const telHref = `tel:${String(settings.phone || '').replace(/[^\d+]/g, '')}`;
  const waHref = (txt) => `https://wa.me/${settings.whatsapp}?text=${encodeURIComponent(txt || `Hi ${settings.site_name}, I have an enquiry.`)}`;
  const shortlistSummary = saved.map((x) => `${x.code} (${x.title})`).join(', ');

  return (
    <SiteContext.Provider value={{ isSaved, toggleSave, openQuickView: setQuickProp, showToast, openChat }}>
      <header className="site-header">
        <div className="wrap bar">
          <Link className="brand" href="/" aria-label={`${settings.site_name} home`}>
            <svg width="30" height="30" viewBox="0 0 32 32" aria-hidden="true">
              <path d="M4 26V12l12-8 12 8v14" fill="none" stroke="#E5C98A" strokeWidth="2.4" strokeLinejoin="round" />
              <path d="M10 26v-9h12v9" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinejoin="round" />
            </svg>
            <span>{settings.site_name}</span>
          </Link>
          <button className="nav-toggle" aria-expanded={navOpen} onClick={() => setNavOpen((v) => !v)}>Menu</button>
          <nav className={`nav ${navOpen ? 'open' : ''}`} aria-label="Main">
            <Link href="/properties" aria-current={pathname === '/properties' ? 'page' : undefined}>Properties</Link>
            <Link href="/properties?category=Residential">Residential</Link>
            <Link href="/properties?category=Commercial">Commercial</Link>
            <Link href="/properties?category=Agriculture">Agriculture</Link>
            <Link href="/blog" aria-current={pathname?.startsWith('/blog') ? 'page' : undefined}>Guides</Link>
            <Link href="/about" aria-current={pathname === '/about' ? 'page' : undefined}>About</Link>
            <Link href="/contact" aria-current={pathname === '/contact' ? 'page' : undefined}>Contact</Link>
            <Link href="/admin" className="nav-admin">Admin</Link>
            <button type="button" className="shortlist-pill" onClick={() => setDrawerOpen(true)}>
              <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/></svg>
              <span>Shortlist</span>
              <span className="shortlist-count">{saved.length}</span>
            </button>
            <a className="btn btn-sm nav-cta" href={telHref}>{settings.phone}</a>
          </nav>
        </div>
      </header>

      <main id="main">{children}</main>

      <footer className="site-footer">
        <div className="wrap foot-grid">
          <div>
            <p className="foot-brand">{settings.site_name}</p>
            <p>{settings.tagline}.</p>
          </div>
          <div>
            <p className="foot-h">Explore</p>
            <ul>
              <li><Link href="/properties">All properties</Link></li>
              <li><Link href="/properties?category=Residential">Residential</Link></li>
              <li><Link href="/properties?category=Commercial">Commercial</Link></li>
              <li><Link href="/properties?category=Agriculture">Agriculture</Link></li>
              <li><Link href="/blog">Buyer Guides</Link></li>
            </ul>
          </div>
          <div>
            <p className="foot-h">Company</p>
            <ul>
              <li><Link href="/about">About us</Link></li>
              <li><Link href="/contact">Contact</Link></li>
              <li><Link href="/admin">Admin portal</Link></li>
              <li><Link href="/privacy-policy">Privacy policy</Link></li>
              <li><Link href="/terms">Terms</Link></li>
            </ul>
          </div>
          <div>
            <p className="foot-h">Visit or call</p>
            <address>
              {settings.address}<br />
              <a href={telHref}>{settings.phone}</a><br />
              <a href={`mailto:${settings.email}`}>{settings.email}</a><br />
              {settings.office_hours}
            </address>
          </div>
        </div>
        <div className="wrap foot-base">&copy; {new Date().getFullYear()} {settings.site_name}. Property details are verified on best effort; please confirm documents before any commitment.</div>
      </footer>

      {quickProp && (
        <div className="modal" role="dialog" aria-modal="true">
          <div className="modal-backdrop" onClick={() => setQuickProp(null)} />
          <div className="modal-card">
            <button type="button" className="modal-close" onClick={() => setQuickProp(null)} aria-label="Close preview">&times;</button>
            <div className="modal-grid">
              <div className="modal-img-wrap">
                <img src={quickProp.cover || '/img/placeholder.svg'} alt={quickProp.title} width="800" height="600" />
              </div>
              <div className="modal-body">
                <div className="card-eyebrow">
                  <span className="pill-code">{quickProp.code}</span>
                  <span className="pill-cat">{quickProp.category}</span>
                </div>
                <h2>{quickProp.title}</h2>
                <p className="loc">{[quickProp.locality, quickProp.city].filter(Boolean).join(', ')}</p>
                <ul className="specs">
                  {quickProp.bedrooms ? <li>{quickProp.bedrooms} BHK</li> : null}
                  {quickProp.bathrooms ? <li>{quickProp.bathrooms} Bath</li> : null}
                  {quickProp.area_size ? <li>{areaText(quickProp)}</li> : null}
                  {quickProp.facing ? <li>{quickProp.facing} Facing</li> : null}
                </ul>
                <p className="muted">{plain(quickProp.description, 220)}</p>
                <div className="modal-actions">
                  <Link className="btn" href={`/properties/${quickProp.slug}`} onClick={() => setQuickProp(null)}>View full property</Link>
                  <a className="btn btn-wa" href={waHref(`Hi, I am interested in ${quickProp.title} (${quickProp.code}).`)} target="_blank" rel="noopener">WhatsApp us</a>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {drawerOpen && (
        <aside className="drawer" aria-label="Saved properties shortlist">
          <div className="drawer-backdrop" onClick={() => setDrawerOpen(false)} />
          <div className="drawer-panel">
            <div className="drawer-head">
              <div><strong>Your Shortlist</strong><span className="muted small">Save properties to compare &amp; share</span></div>
              <button type="button" className="drawer-close" onClick={() => setDrawerOpen(false)} aria-label="Close shortlist">&times;</button>
            </div>
            <div className="drawer-body">
              {!saved.length ? (
                <p className="muted">No properties shortlisted yet. Tap the heart icon on any property card to save it here.</p>
              ) : (
                saved.map((item) => (
                  <div className="saved-item" key={item.id}>
                    <img src={item.img} alt="" />
                    <div className="saved-item-info">
                      <Link href={`/properties/${item.slug}`} onClick={() => setDrawerOpen(false)}>{item.title}</Link>
                      <span className="muted small">{item.code}{item.loc ? ` · ${item.loc}` : ''}</span>
                    </div>
                    <button type="button" className="saved-item-rm" onClick={() => persistSaved(saved.filter((x) => String(x.id) !== String(item.id)))} aria-label="Remove">&times;</button>
                  </div>
                ))
              )}
            </div>
            {saved.length > 0 && (
              <div className="drawer-foot">
                <a className="btn btn-wa btn-block" href={waHref(`Hi, here is my shortlisted properties list: ${shortlistSummary}`)} target="_blank" rel="noopener">Share shortlist on WhatsApp</a>
                <button type="button" className="btn btn-outline btn-sm btn-block" onClick={() => { persistSaved([]); showToast('Shortlist cleared'); }}>Clear shortlist</button>
              </div>
            )}
          </div>
        </aside>
      )}

      {toast && <div className="toast" role="status">{toast}</div>}

      <a className="wa-float" href={waHref()} target="_blank" rel="noopener" aria-label="Chat on WhatsApp">
        <svg width="26" height="26" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5.1-1.3A10 10 0 1 0 12 2Zm5.2 14.2c-.2.6-1.3 1.2-1.8 1.2-.5.1-1 .2-3.3-.7-2.8-1.2-4.5-4-4.7-4.2-.1-.2-1.1-1.5-1.1-2.8s.7-2 1-2.3c.2-.3.5-.3.7-.3h.5c.2 0 .4 0 .6.5l.8 2c.1.2.1.4 0 .5l-.3.5-.4.4c-.1.2-.3.3-.1.6.2.3.8 1.3 1.7 2.1 1.2 1 2.1 1.3 2.4 1.5.3.1.5.1.6-.1l.9-1.1c.2-.3.4-.2.6-.1l1.9.9c.3.1.5.2.5.3.1.2.1.8-.1 1.4Z"/></svg>
      </a>

      {chatOpen ? (
        <div className="chat">
          <div className="chat-head">
            <div><strong>{settings.site_name} assistant</strong><span>Residential · Commercial · Agriculture</span></div>
            <button type="button" onClick={() => setChatOpen(false)} aria-label="Close chat">&times;</button>
          </div>
          <div className="chat-log">
            {chatMsgs.map((m, idx) => {
              if (m.who === 'cards') {
                return (
                  <React.Fragment key={idx}>
                    {m.items.map((p, k) => (
                      <Link className="mini" href={p.url} key={k} onClick={() => setChatOpen(false)}>
                        <img src={p.img} alt="" width="76" height="58" />
                        <div><strong>{p.title}</strong><span>{p.meta}</span><b>{p.badge}</b></div>
                      </Link>
                    ))}
                    {m.viewAll && <Link className="mini" href={m.viewAll} onClick={() => setChatOpen(false)}><strong>View all matching properties &rarr;</strong></Link>}
                  </React.Fragment>
                );
              }
              return <div className={`msg ${m.who}`} key={idx}>{m.text}</div>;
            })}
            {chatBusy && <div className="msg bot" style={{ opacity: 0.6 }}>Typing...</div>}
          </div>
          <div className="chat-opts">
            {chatOpts.map((o) => <button type="button" key={o} onClick={() => sendChat(o)}>{o}</button>)}
          </div>
          <form className="chat-form" onSubmit={(e) => { e.preventDefault(); if (chatInput.trim()) sendChat(chatInput.trim()); }}>
            <input value={chatInput} onChange={(e) => setChatInput(e.target.value)} maxLength={300} placeholder="Try: Commercial space, 3BHK flat, or agriculture" />
            <button type="submit" className="btn btn-sm">Send</button>
          </form>
        </div>
      ) : (
        <button type="button" className="chat-fab" onClick={openChat}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>
          <span>Ask Advisor</span>
        </button>
      )}
    </SiteContext.Provider>
  );
}
