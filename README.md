# InfinityProp: real estate website, admin portal and chatbot

Custom Node.js application (no WordPress). Server-rendered pages for speed and SEO, SQLite database, no external services required to run.

## Features
- Public site: home, listings with filters/sort/pagination, property detail (gallery, map, directions, video, similar), city pages for Hyderabad / Warangal / Jangaon, blog, about, contact, privacy, terms
- Admin portal (`/admin`): dashboard analytics, property CRUD, duplicate, feature, draft/publish, sold/rented, multi-photo upload with drag-to-reorder and automatic WebP optimisation, media library, leads CRM (status pipeline, notes, assignment, CSV export), blog editor, team and roles (admin / agent), settings
- Lead capture: enquiry forms, chatbot, honeypot + timing + rate limiting, email alerts, duplicate-submit protection
- Chatbot: understands budgets ("under 60 lakh"), BHK, property type, Telangana localities, English and common Telugu words; searches live listings, answers Telangana FAQs (registration, RERA, HMDA/DTCP/KUDA, loans, NRI), captures leads
- SEO: clean URLs, titles/meta/canonical, Open Graph, JSON-LD (RealEstateAgent, RealEstateListing, BreadcrumbList, BlogPosting, WebSite), sitemap.xml, robots.txt, city landing pages, noindex on filtered pages
- Security: bcrypt, signed httpOnly cookies, CSRF on all admin forms, CSP with nonces, helmet headers, login rate limiting, validated uploads, role permissions
- Operations: `/healthz`, daily automatic DB backup, Dockerfile + Caddy (automatic HTTPS)

## Run locally
```bash
npm install
cp .env.example .env        # for local use set NODE_ENV=development and SITE_URL=http://localhost:3000
npm run seed:demo           # optional sample data (admin@example.com / ChangeMe-12345 unless ADMIN_* set)
npm start                   # http://localhost:3000   admin: /admin
```
If no admin exists on first start, one is created from `ADMIN_EMAIL` / `ADMIN_PASSWORD` (a random password is printed once if none is set).

## Deploy
See `docs/DEPLOYMENT_GUIDE.md`.

## Project layout
```
server.js            app setup, security headers, sessions
src/routes/          public.js, api.js (enquiry + chat), admin.js
src/chatbot.js       chatbot engine;  src/data/locations.js = cities and localities
src/properties.js    one search function used by site, chatbot and admin
views/               EJS templates (public, admin/)
public/              CSS, JS, images
scripts/             seed-demo.js, backup.js, backup-offsite.sh
```
