export const AREA_TO_SQFT = { sqft: 1, sqyd: 9, gunta: 1089, acre: 43560 };
export const AREA_LABEL = { sqft: 'sq.ft', sqyd: 'sq.yd', gunta: 'guntas', acre: 'acres' };

export const CATEGORIES = [
  'Residential',
  'Commercial',
  'Agriculture',
  'Apartment',
  'Villa',
  'Independent House',
  'Plot',
  'Farm House',
  'Industrial',
];

export const SECTOR_MAP = {
  Residential: ['Residential', 'Apartment', 'Villa', 'Independent House'],
  Agriculture: ['Agriculture', 'Agricultural Land', 'Farm House'],
};

export const AMENITIES = [
  'Gated Community',
  'Car Parking',
  'Lift',
  'Power Backup',
  '24x7 Security',
  'CCTV',
  'Clubhouse',
  'Swimming Pool',
  'Gym',
  'Children Play Area',
  'Garden',
  'Water Supply (Borewell)',
  'Municipal Water',
  'Vastu Compliant',
  'Near Highway',
  'Near School',
  'Near Hospital',
  'Compound Wall',
  'Government Approved',
  'Zoning Cleared',
  'Registered Layout',
  'Clear Title',
];

export const FACINGS = ['East', 'West', 'North', 'South', 'North-East', 'North-West', 'South-East', 'South-West'];

export const LEAD_STATUSES = {
  new: 'New',
  contacted: 'Contacted',
  site_visit: 'Site visit',
  negotiation: 'Negotiation',
  won: 'Won',
  lost: 'Lost',
};

export const DEFAULT_SETTINGS = {
  site_name: 'InfinityProp',
  tagline: 'Residential, commercial and agricultural properties',
  phone: '+91 8466908705',
  whatsapp: '918466908705',
  email: 'hello@infinityprop.example',
  address: '120 Market Avenue, Suite 400',
  office_hours: 'Mon to Sat, 9:30 am to 6:30 pm',
  about_text:
    'We help families, businesses and landowners explore verified residential, commercial and agricultural properties.\n\nEvery listing is reviewed by our internal team before it goes live. Confidential owner and verification records stay private in our Auth0-protected admin workspace while visitors see clear specifications, high-resolution photos and layout details.\n\nWhether you are searching for a family home, a commercial hub or open agricultural acreage, our advisors can arrange an in-person or live video tour.',
};

export function trimNum(x) {
  return String(Math.round(x * 100) / 100).replace(/\.0+$/, '');
}

export function areaText(p) {
  if (!p || !p.area_size) return '';
  return `${trimNum(p.area_size)} ${AREA_LABEL[p.area_unit] || p.area_unit}`;
}

export function toSqft(size, unit) {
  return Math.round((Number(size) || 0) * (AREA_TO_SQFT[unit] || 1));
}

export function slugify(s) {
  return String(s || '')
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);
}

export function normalizePhone(raw) {
  const s = String(raw || '').trim();
  let d = s.replace(/\D/g, '');
  if (s.startsWith('+')) return d.length >= 8 && d.length <= 15 ? `+${d}` : null;
  if (d.length === 11 && d.startsWith('0')) d = d.slice(1);
  if (/^[6-9]\d{9}$/.test(d)) return `+91${d}`;
  if (d.length === 10) return `+1${d}`;
  return d.length >= 8 && d.length <= 15 ? `+${d}` : null;
}

export function validEmail(e) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e || '') && e.length <= 120;
}

export function youtubeEmbed(url) {
  if (!url) return '';
  const m = String(url).match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/|shorts\/))([\w-]{11})/);
  return m ? `https://www.youtube-nocookie.com/embed/${m[1]}` : '';
}

export function plain(text, n = 155) {
  const t = String(text || '').replace(/[#*\-\n\r]+/g, ' ').replace(/\s+/g, ' ').trim();
  return t.length > n ? t.slice(0, n - 1).replace(/\s\S*$/, '') + '…' : t;
}

export function fmtDate(d) {
  if (!d) return '';
  return new Date(d).toLocaleDateString('en-US', { day: 'numeric', month: 'short', year: 'numeric' });
}

export const SUPABASE_SAMPLE_BASE = `${process.env.SUPABASE_URL || 'https://emgqeuiobggkuvudpnmz.supabase.co'}/storage/v1/object/public/property-images/samples`;

export const SEED_DEMO_ITEMS = [
  {
    code: 'IP-0001',
    slug: '3bhk-sunlit-corner-residence-ip-0001',
    title: '3BHK Sunlit Corner Residence',
    category: 'Residential',
    city: 'Metro Central',
    locality: 'Oakwood District',
    area_size: 1650,
    area_unit: 'sqft',
    bedrooms: 3,
    bathrooms: 3,
    facing: 'East',
    featured: true,
    status: 'available',
    amenities: ['Gated Community', 'Car Parking', 'Lift', 'Power Backup', '24x7 Security', 'Clubhouse', 'Swimming Pool', 'Gym', 'Clear Title'],
    imgs: ['apartment.webp', 'interior.webp', 'apartment-detail.webp'],
    priv: {
      internal_owner_name: 'Arjun Verma',
      internal_owner_phone: '+1 (555) 310-8821',
      internal_owner_email: 'arjun.v@private.example',
      internal_legal_status: 'Verified & Clear',
      internal_doc_ref: 'Deed #RF-2024-118',
      internal_valuation: 'Internal Tier A — High demand unit',
      internal_commission: 'Exclusive Mandate · 2%',
      internal_notes: 'Keys held at Oakwood concierge desk. Seller prefers afternoon tours.',
    },
  },
  {
    code: 'IP-0002',
    slug: 'contemporary-4bhk-garden-villa-ip-0002',
    title: 'Contemporary 4BHK Garden Villa',
    category: 'Villa',
    city: 'North Hills',
    locality: 'Crestview Enclave',
    area_size: 3200,
    area_unit: 'sqft',
    bedrooms: 4,
    bathrooms: 5,
    facing: 'North-East',
    featured: true,
    status: 'available',
    amenities: ['Gated Community', 'Car Parking', 'Garden', 'Swimming Pool', 'Clubhouse', '24x7 Security', 'Vastu Compliant'],
    imgs: ['villa.webp', 'villa-garden.webp', 'interior-detail.webp'],
    priv: {
      internal_owner_name: 'Meera Nair',
      internal_owner_phone: '+1 (555) 442-1904',
      internal_owner_email: 'meera.n@private.example',
      internal_legal_status: 'Verified & Clear',
      internal_doc_ref: 'Plot Registry #CV-890',
      internal_valuation: 'Premium corner villa valuation',
      internal_commission: 'Direct Owner Mandate',
      internal_notes: '24-hour advance notice required before client walkthrough.',
    },
  },
  {
    code: 'IP-0003',
    slug: 'prime-glass-front-commercial-hub-ip-0003',
    title: 'Prime Glass-Front Commercial Hub',
    category: 'Commercial',
    city: 'Business Bay',
    locality: 'Midtown Plaza',
    area_size: 2850,
    area_unit: 'sqft',
    bedrooms: 0,
    bathrooms: 2,
    facing: 'North',
    featured: true,
    status: 'available',
    amenities: ['Car Parking', 'Power Backup', '24x7 Security', 'CCTV', 'Near Highway', 'Zoning Cleared', 'Clear Title'],
    imgs: ['commercial.webp', 'city-hyd.webp', 'interior.webp'],
    priv: {
      internal_owner_name: 'Horizon Holdings LLC',
      internal_owner_phone: '+1 (555) 780-3320',
      internal_owner_email: 'assets@horizon.example',
      internal_legal_status: 'Verified & Clear',
      internal_doc_ref: 'Commercial Zone Permit #CZ-412',
      internal_valuation: 'Grade-A commercial corner frontage',
      internal_commission: 'Corporate Mandate · 2.5%',
      internal_notes: 'Double-height lobby access; loading dock available at rear.',
    },
  },
  {
    code: 'IP-0004',
    slug: '5-acre-fertile-orchard-and-agriculture-estate-ip-0004',
    title: '5-Acre Fertile Orchard & Agriculture Estate',
    category: 'Agriculture',
    city: 'Greenfield Valley',
    locality: 'Meadowbrook Sector',
    area_size: 5,
    area_unit: 'acre',
    bedrooms: 0,
    bathrooms: 0,
    facing: 'East',
    featured: true,
    status: 'available',
    amenities: ['Water Supply (Borewell)', 'Near Highway', 'Clear Title', 'Compound Wall', 'Government Approved'],
    imgs: ['farmland.webp', 'plot.webp', 'villa-garden.webp'],
    priv: {
      internal_owner_name: 'Suresh Reddy',
      internal_owner_phone: '+1 (555) 619-7741',
      internal_owner_email: 'suresh.r@private.example',
      internal_legal_status: 'Verified & Clear',
      internal_doc_ref: 'Survey Parcel #44-B / 45-A',
      internal_valuation: 'Irrigated dual-borewell parcel',
      internal_commission: '2% Standard Mandate',
      internal_notes: 'Drip irrigation installed across east wing; tractor access gate on north road.',
    },
  },
  {
    code: 'IP-0005',
    slug: '2bhk-smart-urban-apartment-ip-0005',
    title: '2BHK Smart Urban Apartment',
    category: 'Apartment',
    city: 'Metro Central',
    locality: 'Lakefront Avenue',
    area_size: 1180,
    area_unit: 'sqft',
    bedrooms: 2,
    bathrooms: 2,
    facing: 'North',
    featured: true,
    status: 'available',
    amenities: ['Lift', 'Car Parking', 'Power Backup', '24x7 Security'],
    imgs: ['apartment-detail.webp', 'interior-detail.webp', 'apartment.webp'],
    priv: {
      internal_owner_name: 'Priya Menon',
      internal_owner_phone: '+1 (555) 902-4411',
      internal_owner_email: 'priya.m@private.example',
      internal_legal_status: 'Documents Requested',
      internal_doc_ref: 'Unit #704 / Tower B',
      internal_valuation: 'Standard residential benchmark',
      internal_commission: 'Open Listing',
      internal_notes: 'Waiting on updated utility clearance certificate from owner.',
    },
  },
  {
    code: 'IP-0006',
    slug: 'registered-open-residential-plot-ip-0006',
    title: 'Registered Open Residential Plot',
    category: 'Plot',
    city: 'Sunridge',
    locality: 'Parkside Layout',
    area_size: 300,
    area_unit: 'sqyd',
    bedrooms: 0,
    bathrooms: 0,
    facing: 'East',
    featured: true,
    status: 'available',
    amenities: ['Registered Layout', 'Clear Title', 'Compound Wall', 'Near Highway'],
    imgs: ['plot.webp', 'city-hyd.webp', 'farmland.webp'],
    priv: {
      internal_owner_name: 'Kiran Deshmukh',
      internal_owner_phone: '+1 (555) 211-8890',
      internal_owner_email: '',
      internal_legal_status: 'Verified & Clear',
      internal_doc_ref: 'Layout Plot #19',
      internal_valuation: 'Corner 40ft road-facing plot',
      internal_commission: 'Exclusive · 2%',
      internal_notes: 'Boundary stones verified in October survey.',
    },
  },
  {
    code: 'IP-0007',
    slug: '3bhk-independent-courtyard-house-ip-0007',
    title: '3BHK Independent Courtyard House',
    category: 'Independent House',
    city: 'Riverside',
    locality: 'Cedar Lane',
    area_size: 1800,
    area_unit: 'sqft',
    bedrooms: 3,
    bathrooms: 3,
    facing: 'West',
    featured: false,
    status: 'available',
    amenities: ['Car Parking', 'Garden', 'Water Supply (Borewell)', 'Vastu Compliant'],
    imgs: ['house.webp', 'interior.webp', 'villa-garden.webp'],
    priv: {
      internal_owner_name: 'Lakshmi Rao',
      internal_owner_phone: '+1 (555) 550-2910',
      internal_owner_email: '',
      internal_legal_status: 'Verified & Clear',
      internal_doc_ref: 'House Deed #908',
      internal_valuation: 'Corner residential house',
      internal_commission: 'Standard Mandate',
      internal_notes: 'Recently repainted; solar water heater on terrace.',
    },
  },
  {
    code: 'IP-0008',
    slug: 'boutique-retail-and-office-suite-ip-0008',
    title: 'Boutique Retail & Office Suite',
    category: 'Commercial',
    city: 'Business Bay',
    locality: 'Market Square',
    area_size: 1250,
    area_unit: 'sqft',
    bedrooms: 0,
    bathrooms: 1,
    facing: 'North',
    featured: false,
    status: 'available',
    amenities: ['Car Parking', 'Power Backup', 'Near Highway', 'Zoning Cleared'],
    imgs: ['commercial.webp', 'interior-detail.webp', 'city-hyd.webp'],
    priv: {
      internal_owner_name: 'Vikram Capital Group',
      internal_owner_phone: '+1 (555) 813-6670',
      internal_owner_email: 'deals@vikramcap.example',
      internal_legal_status: 'Verified & Clear',
      internal_doc_ref: 'Suite #204 Commercial Deed',
      internal_valuation: 'High footfall retail corridor',
      internal_commission: '2% Mandate',
      internal_notes: 'Flexible partition layout; dedicated signage fascia.',
    },
  },
  {
    code: 'IP-0009',
    slug: 'countryside-orchard-farm-house-ip-0009',
    title: 'Countryside Orchard Farm House',
    category: 'Farm House',
    city: 'Greenfield Valley',
    locality: 'Willow Creek',
    area_size: 2,
    area_unit: 'acre',
    bedrooms: 2,
    bathrooms: 2,
    facing: 'East',
    featured: true,
    status: 'available',
    amenities: ['Garden', 'Water Supply (Borewell)', 'Compound Wall', 'Clear Title'],
    imgs: ['farmland.webp', 'villa.webp', 'villa-garden.webp'],
    priv: {
      internal_owner_name: 'Rohan Kulkarni',
      internal_owner_phone: '+1 (555) 394-1122',
      internal_owner_email: 'rohan.k@private.example',
      internal_legal_status: 'Verified & Clear',
      internal_doc_ref: 'Survey #112 / Farmhouse',
      internal_valuation: 'Weekend retreat & orchard yield',
      internal_commission: 'Exclusive Mandate',
      internal_notes: 'Caretaker lives at south gatehouse; call ahead before visit.',
    },
  },
  {
    code: 'IP-0010',
    slug: 'logistics-and-industrial-warehouse-parcel-ip-0010',
    title: 'Logistics & Industrial Warehouse Parcel',
    category: 'Industrial',
    city: 'Harbor Corridor',
    locality: 'Logistics Park East',
    area_size: 12000,
    area_unit: 'sqft',
    bedrooms: 0,
    bathrooms: 2,
    facing: 'North-East',
    featured: false,
    status: 'available',
    amenities: ['Near Highway', '24x7 Security', 'Power Backup', 'Zoning Cleared', 'Clear Title'],
    imgs: ['commercial.webp', 'plot.webp', 'city-hyd.webp'],
    priv: {
      internal_owner_name: 'Apex Logistics Partners',
      internal_owner_phone: '+1 (555) 607-9932',
      internal_owner_email: 'ops@apexlogistics.example',
      internal_legal_status: 'Verified & Clear',
      internal_doc_ref: 'Industrial Parcel #IND-77',
      internal_valuation: 'Heavy vehicle turning radius approved',
      internal_commission: 'Corporate Mandate',
      internal_notes: 'Three-phase industrial transformer installed.',
    },
  },
  {
    code: 'IP-0011',
    slug: '6-acre-irrigated-agricultural-land-ip-0011',
    title: '6-Acre Irrigated Agricultural Land',
    category: 'Agriculture',
    city: 'Greenfield Valley',
    locality: 'Riverbend Road',
    area_size: 6,
    area_unit: 'acre',
    bedrooms: 0,
    bathrooms: 0,
    facing: 'North',
    featured: false,
    status: 'available',
    amenities: ['Water Supply (Borewell)', 'Clear Title', 'Government Approved'],
    imgs: ['farmland.webp', 'plot.webp', 'house.webp'],
    priv: {
      internal_owner_name: 'Nirmala Devi',
      internal_owner_phone: '+1 (555) 774-2098',
      internal_owner_email: '',
      internal_legal_status: 'Pending Review',
      internal_doc_ref: 'Parcel #78-C',
      internal_valuation: 'Adjacent to canal feeder road',
      internal_commission: '2%',
      internal_notes: 'Confirm boundary fencing with local surveyor before scheduling tour.',
    },
  },
  {
    code: 'IP-0012',
    slug: 'penthouse-suite-in-parkview-towers-ip-0012',
    title: 'Penthouse Suite in Parkview Towers',
    category: 'Residential',
    city: 'Metro Central',
    locality: 'Parkview Ridge',
    area_size: 2450,
    area_unit: 'sqft',
    bedrooms: 3,
    bathrooms: 4,
    facing: 'East',
    featured: false,
    status: 'sold',
    amenities: ['Gated Community', 'Lift', 'Clubhouse', 'Car Parking'],
    imgs: ['interior.webp', 'apartment.webp', 'interior-detail.webp'],
    priv: {
      internal_owner_name: 'Anand Sharma',
      internal_owner_phone: '+1 (555) 482-7710',
      internal_owner_email: '',
      internal_legal_status: 'Verified & Clear',
      internal_doc_ref: 'Closed Transaction #2026-09',
      internal_valuation: 'Archive benchmark',
      internal_commission: 'Completed',
      internal_notes: 'Handover completed.',
    },
  },
];

export const SEED_POSTS = [
  {
    title: 'Checklist before choosing residential, commercial, or agricultural land',
    slug: 'checklist-before-choosing-residential-commercial-or-agricultural-land',
    excerpt: 'Key questions to ask about zoning, access roads, utilities, and title verification.',
    cover: `${SUPABASE_SAMPLE_BASE}/plot.webp`,
    content:
      '## Match the category to your goal\n\nResidential properties focus on livability, daylight, and neighborhood amenities. Commercial spaces prioritize visibility, parking, and zoning clearances. Agricultural land requires soil, water source, and boundary verification.\n\n## Essential verification steps\n\n- Confirm the deed chain and ownership records\n- Verify zoning and local layout approvals\n- Measure boundaries and road access in person\n- Review utility connections (power, water, drainage)\n\n## Book a guided tour\n\nSchedule an in-person walkthrough or live video tour with our advisory team.',
  },
  {
    title: 'Comparing Residential vs Commercial vs Agricultural properties',
    slug: 'comparing-residential-vs-commercial-vs-agricultural-properties',
    excerpt: 'How layout, utilities, access, and maintenance differ across the three main sectors.',
    cover: `${SUPABASE_SAMPLE_BASE}/commercial.webp`,
    content:
      '## Residential\n\nDesigned for comfort, community amenities, and everyday family convenience.\n\n## Commercial\n\nBuilt around road frontage, signage visibility, parking capacity, and business zoning.\n\n## Agriculture\n\nEvaluated by acreage, irrigation/water supply, soil quality, and highway connectivity.',
  },
];
