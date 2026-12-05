import { areaText, normalizePhone } from './domain.js';
import { createLead, getDistinctLocations, getSettings, searchPublicProperties } from './supabase.js';

function detectCategory(t) {
  if (/\b(agri|agriculture|agricultural|farm ?land|acres?|crops?|orchard)\b/.test(t)) return 'Agriculture';
  if (/\bfarm ?house\b/.test(t)) return 'Farm House';
  if (/\b(commercial|shop|office|showroom|retail|business)\b/.test(t)) return 'Commercial';
  if (/\b(industrial|warehouse|factory|logistics)\b/.test(t)) return 'Industrial';
  if (/\b(residential|housing|family home)\b/.test(t)) return 'Residential';
  if (/\b(plot|plots|land|yards?|site|open plot)\b/.test(t)) return 'Plot';
  if (/\b(villa|villas)\b/.test(t)) return 'Villa';
  if (/\b(independent|house|home)\b/.test(t)) return 'Independent House';
  if (/\b(flat|flats|apartment|apartments|bhk|2bhk|3bhk|4bhk)\b/.test(t)) return 'Apartment';
  return null;
}

function detectFacing(t) {
  if (/\bnorth[- ]?east\b/.test(t)) return 'North-East';
  if (/\bnorth[- ]?west\b/.test(t)) return 'North-West';
  if (/\bsouth[- ]?east\b/.test(t)) return 'South-East';
  if (/\bsouth[- ]?west\b/.test(t)) return 'South-West';
  if (/\beast\b/.test(t)) return 'East';
  if (/\bwest\b/.test(t)) return 'West';
  if (/\bnorth\b/.test(t)) return 'North';
  if (/\bsouth\b/.test(t)) return 'South';
  return null;
}

function detectBeds(t) {
  const m = t.match(/\b([1-5])\s*(?:bhk|bed|bedroom|bedrooms)\b/);
  return m ? +m[1] : null;
}

const FAQ = [
  {
    k: /\b(document|documents|papers|title|encumbrance|verification|verify|legal)\b/,
    a: 'Every listing undergoes an internal title, layout, and document review before going live. Request a callback or site visit and our advisor will share the public verification summary.',
  },
  {
    k: /\b(zoning|approval|approved|permit|commercial|agriculture)\b/,
    a: 'Listings display their category (Residential, Commercial, Agriculture, Industrial, etc.) and key approval amenities like Clear Title, Zoning Cleared, or Government Approved.',
  },
  {
    k: /\b(vastu|facing)\b/,
    a: 'Many listings include orientation details (East, North-East, North, etc.). Try typing "east facing residential" or "north facing plot" and I will search matching listings.',
  },
];

const GREET = /^(hi|hii+|hello|hey|namaste|good (morning|afternoon|evening)|start|menu|help)\b/;
const THANKS = /\b(thanks|thank you|thx)\b/;
const VISIT = /\b(visit|site visit|callback|call me|call back|contact|talk|speak|agent|expert|advisor|human|enquir|inquir|interested)\b/;
const MAIN_OPTIONS = ['Residential', 'Commercial', 'Agriculture', 'Talk to an advisor'];

function reply(text, extra = {}) {
  return { messages: [text], options: [], properties: [], ...extra };
}

function propertyCards(rows) {
  return rows.map((p) => ({
    title: p.title,
    badge: p.category,
    meta: [p.locality, p.city, p.bedrooms ? `${p.bedrooms} BHK` : '', p.facing ? `${p.facing} facing` : '', areaText(p)]
      .filter(Boolean)
      .join(' · '),
    url: `/properties/${p.slug}`,
    img: p.cover || '/img/placeholder.svg',
  }));
}

function describe(ctx) {
  const parts = [];
  if (ctx.facing) parts.push(`${ctx.facing}-facing`);
  if (ctx.beds) parts.push(`${ctx.beds} BHK`);
  parts.push(ctx.category ? ctx.category.toLowerCase() : 'properties');
  if (ctx.locality) parts.push(`in ${ctx.locality}`);
  else if (ctx.city) parts.push(`in ${ctx.city}`);
  return parts.join(' ');
}

export async function handleChat(body, meta) {
  const text = String(body.message || '').trim().slice(0, 400);
  const ctx = { ...(body.ctx || {}) };
  const t = text.toLowerCase();

  if (ctx.step === 'name') {
    if (/^(cancel|no|stop|back)$/i.test(t)) {
      ctx.step = null;
      return reply('No problem. What else can I help with?', { options: MAIN_OPTIONS, ctx });
    }
    if (text.length < 2) return reply('Could you tell me your name?', { ctx });
    ctx.name = text.slice(0, 60);
    ctx.step = 'phone';
    return reply(`Thanks, ${ctx.name.split(' ')[0]}! What is your phone number so our advisor can reach you?`, { ctx });
  }

  if (ctx.step === 'phone') {
    if (/^(cancel|stop|back)$/i.test(t)) {
      ctx.step = null;
      return reply('Okay, cancelled. What else can I help with?', { options: MAIN_OPTIONS, ctx });
    }
    const phone = normalizePhone(text);
    if (!phone) return reply('Please enter a valid phone number (e.g. 8466908705 or +91 8466908705).', { ctx });
    const interest = ctx.interest || describe(ctx);
    const out = await createLead({
      name: ctx.name,
      phone,
      source: 'chatbot',
      property_id: ctx.propertyId || null,
      message: `Chatbot enquiry: ${interest}.`,
      page_url: meta.page,
    });
    const s = await getSettings();
    ctx.step = null;
    ctx.name = null;
    ctx.interest = null;
    if (!out.ok) return reply('Sorry, I could not save your details. Please call us directly.', { ctx, options: MAIN_OPTIONS });
    return reply(`Done! An advisor will call ${phone} shortly (${s.office_hours}). You can also reach us on WhatsApp now.`, {
      ctx,
      leadCreated: true,
      whatsapp: true,
      options: ['Residential', 'Commercial', 'Agriculture'],
    });
  }

  if (!text) {
    return reply('Hello! I am the InfinityProp assistant. Pick a property sector below or tell me what you are looking for.', {
      options: MAIN_OPTIONS,
      ctx,
    });
  }

  const { cities, localities } = await getDistinctLocations();
  const cityHit = cities.find((c) => t.includes(c.toLowerCase())) || null;
  const locHit = localities.find((l) => t.includes(l.toLowerCase())) || null;
  const found = {
    city: cityHit,
    loc: locHit,
    category: detectCategory(t),
    facing: detectFacing(t),
    beds: detectBeds(t),
  };
  const hasCriteria = found.city || found.loc || found.category || found.facing || found.beds;

  if (/^(talk to an advisor|talk to an expert|book a site visit|request a callback)$/.test(t) || (VISIT.test(t) && !hasCriteria)) {
    ctx.step = 'name';
    return reply('Happy to connect you with a property advisor for a site or video tour. May I have your name?', { ctx });
  }

  const faq = FAQ.find((f) => f.k.test(t));
  if (faq && !found.beds && !found.city && !found.loc && !found.category) {
    return reply(faq.a, { ctx, options: MAIN_OPTIONS });
  }

  if (THANKS.test(t)) return reply('You are welcome! Anything else I can help with?', { ctx, options: MAIN_OPTIONS });
  if (GREET.test(t) && !hasCriteria) {
    return reply('Welcome! Browse Residential, Commercial, or Agriculture listings, or ask about a specific type like "3BHK apartment", "commercial office", or "agricultural land".', {
      ctx,
      options: MAIN_OPTIONS,
    });
  }

  if (hasCriteria || /show more properties/.test(t)) {
    if (found.city) { ctx.city = found.city; ctx.locality = null; }
    if (found.loc) { ctx.locality = found.loc; }
    if (found.category) ctx.category = found.category;
    if (found.facing) ctx.facing = found.facing;
    if (found.beds) ctx.beds = found.beds;

    const f = { perPage: 4, sort: 'popular', status: 'available' };
    if (ctx.city) f.city = ctx.city;
    if (ctx.locality) f.location = ctx.locality;
    if (ctx.category) f.category = ctx.category;
    if (ctx.facing) f.facing = ctx.facing;
    if (ctx.beds) f.beds = ctx.beds;

    let res = await searchPublicProperties(f);
    let relaxed = false;
    if (!res.total && f.location) { delete f.location; res = await searchPublicProperties(f); relaxed = true; }
    if (!res.total && f.facing) { delete f.facing; res = await searchPublicProperties(f); relaxed = true; }

    const what = describe(ctx);
    if (!res.total) {
      ctx.interest = `Requirement: ${what}`;
      return reply(`I could not find a live listing for ${what} right now. Would you like an advisor to alert you when matching properties are added?`, {
        ctx,
        options: MAIN_OPTIONS,
      });
    }
    const intro = relaxed
      ? `Here are close options matching ${what}:`
      : `Here ${res.total === 1 ? 'is' : 'are'} ${Math.min(res.total, 4)} of ${res.total} verified ${res.total === 1 ? 'listing' : 'listings'} for ${what}:`;
    ctx.interest = `Looking for ${what}`;
    const more = `/properties?${new URLSearchParams({
      ...(ctx.city ? { city: ctx.city } : {}),
      ...(ctx.category ? { category: ctx.category } : {}),
      ...(ctx.facing ? { facing: ctx.facing } : {}),
    })}`;
    return { messages: [intro], properties: propertyCards(res.rows), options: ['Talk to an advisor', 'Refine my search'], viewAll: more, ctx };
  }

  if (/refine|change|new search|start over/.test(t)) {
    return reply('Sure! Choose a category or describe what you need — e.g. "Residential villa", "Commercial office", or "Agriculture land".', {
      ctx: {},
      options: MAIN_OPTIONS,
    });
  }

  ctx.interest = `Question: ${text.slice(0, 120)}`;
  return reply('I can search by category (Residential, Commercial, Agriculture), BHK, or Vastu facing, or connect you with an advisor.', {
    ctx,
    options: MAIN_OPTIONS,
  });
}
