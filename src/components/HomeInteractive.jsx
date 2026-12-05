'use client';

import { useState } from 'react';
import Link from 'next/link';
import PropertyCard from './PropertyCard';
import { useSite } from './SiteChrome';
import { CATEGORIES } from '@/lib/domain';

const SECTOR_INFO = {
  residential: {
    title: 'Residential Properties',
    text: 'Apartments, villas, independent houses, and residential plots reviewed for access roads, utilities, and clear layout details.',
  },
  commercial: {
    title: 'Commercial & Industrial',
    text: 'Offices, retail showrooms, business spaces, and industrial parcels checked for frontage, parking, power backup, and zoning.',
  },
  agriculture: {
    title: 'Agricultural Land & Farm Houses',
    text: 'Fertile farmland, orchards, and countryside retreats with water availability, boundary access, and acreage details.',
  },
  verification: {
    title: 'Confidential Title & Record Review',
    text: 'Seller contacts, document references, and verification notes are securely stored in the Auth0-protected admin workspace before any listing goes live.',
  },
};

export function FeaturedShowcase({ featured }) {
  const [tab, setTab] = useState('all');
  const availCats = [...new Set(featured.map((p) => p.category))];
  const shown = tab === 'all' ? featured : featured.filter((p) => p.category === tab);

  return (
    <section className="section section-tint">
      <div className="wrap">
        <div className="sec-head">
          <div>
            <h2>Featured showcase</h2>
            <p className="muted">Filter by category right here or open Quick Preview on any card</p>
          </div>
          <Link href="/properties">See all properties &rarr;</Link>
        </div>
        <div className="filter-tabs" role="tablist">
          <button type="button" className={`tab-pill ${tab === 'all' ? 'active' : ''}`} onClick={() => setTab('all')}>All Featured</button>
          {availCats.map((c) => (
            <button type="button" key={c} className={`tab-pill ${tab === c ? 'active' : ''}`} onClick={() => setTab(c)}>{c}</button>
          ))}
        </div>
        <div className="grid">
          {shown.map((p) => <PropertyCard p={p} key={p.id} />)}
        </div>
      </div>
    </section>
  );
}

export function SectorAndJourney() {
  const [app, setApp] = useState('residential');
  const [step, setStep] = useState(0);
  const steps = [
    ['01', 'Shortlist & Compare', 'Save your favourite properties using the heart icon and compare specs side-by-side.'],
    ['02', 'Review Specs & Zoning', 'Check category details, orientation, road access, and exact area measurements upfront.'],
    ['03', 'Site Visit or Live Video Tour', 'Walk the property in person at your convenience, or join a live guided video call from anywhere.'],
    ['04', 'Confidential Advisor Support', 'Seller & verification records remain private in our Auth0 admin portal while our advisors assist you.'],
  ];

  return (
    <section className="section">
      <div className="wrap two-col">
        <div>
          <h2>Browse all property types</h2>
          <p className="muted">Compare homes, commercial offices, industrial sites, and agricultural acreage in square feet, square yards, guntas, or acres.</p>
          <div className="chips">
            {CATEGORIES.map((c) => <Link className="chip" href={`/properties?category=${encodeURIComponent(c)}`} key={c}>{c}</Link>)}
          </div>
          <div className="approval-explorer">
            <h3>Tap a sector or check to learn more</h3>
            <div className="approval-pills">
              {Object.keys(SECTOR_INFO).map((k) => (
                <button type="button" key={k} className={`app-pill ${app === k ? 'active' : ''}`} onClick={() => setApp(k)}>
                  {k === 'verification' ? 'Title Review' : k.charAt(0).toUpperCase() + k.slice(1)}
                </button>
              ))}
            </div>
            <div className="approval-box">
              <strong>{SECTOR_INFO[app].title}</strong>
              <p className="muted small">{SECTOR_INFO[app].text}</p>
            </div>
          </div>
        </div>

        <div className="promise">
          <h3>Your 4-step property journey</h3>
          <div className="journey-tabs">
            {steps.map(([num, title, desc], idx) => (
              <button type="button" key={num} className={`j-step ${step === idx ? 'active' : ''}`} onClick={() => setStep(idx)}>
                <span className="j-num">{num}</span>
                <div><strong>{title}</strong><p className="muted small">{desc}</p></div>
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

export function CtaChatButton() {
  const { openChat } = useSite();
  return <button type="button" className="btn btn-gold" onClick={openChat}>Chat with Advisor</button>;
}
