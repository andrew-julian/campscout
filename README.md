# 🏕️ CampScout

**Find available campsites across Parks Victoria, faster.**

CampScout is an availability aggregator for Parks Victoria campgrounds. It fixes the usability problems with the Parks Vic booking site by letting you search across all campgrounds at once, see consecutive nights at a glance, and jump straight to the official booking page.

> CampScout is **not** a booking engine. It finds availability and links to official Parks Victoria booking pages.

🔗 **Live site:** https://campscout-77k.pages.dev

---

## Coverage

CampScout covers Parks Victoria campgrounds that use the [BookEasy](https://bookings.parks.vic.gov.au) online booking system. A full list of covered campgrounds is at [/campgrounds](https://campscout-77k.pages.dev/campgrounds).

**Important:** Absence of a campground from CampScout does not mean it's unavailable — it means we don't have data for it yet.

---

## Architecture

```
campscout/
├── scraper/
│   ├── catalogue.py     # Discovers all campground slugs + operatorIds
│   └── scrape.py        # Scrapes availability grids, outputs JSON
├── web/                 # Next.js 15 app (App Router + Tailwind CSS)
│   ├── app/
│   │   ├── page.tsx           # Search homepage
│   │   ├── results/           # Search results page
│   │   ├── campgrounds/       # Coverage register
│   │   ├── campground/[slug]/ # Per-campground availability grid
│   │   └── watch/             # Email watch alert form
│   ├── lib/
│   │   ├── db.ts              # D1 database queries
│   │   ├── availability.ts    # Business logic (consecutive nights etc.)
│   │   └── types.ts           # TypeScript types
│   └── wrangler.toml          # Cloudflare Pages config
├── schema.sql           # D1 database schema
└── data/                # Scraped data (gitignored)
```

---

## Running the scraper locally

```bash
cd scraper
pip install -r requirements.txt

# Discover campgrounds
python catalogue.py

# Scrape availability
python scrape.py
```

---

## Web development

```bash
cd web
npm install
npm run dev        # http://localhost:3000
npm run build      # Production build
npm run pages:build  # Build for Cloudflare Pages
```

---

## Cloudflare deployment

```bash
cd web
npm run pages:build
npx wrangler pages deploy .vercel/output/static --project-name campscout
```

### D1 Database

- **Database:** `campscout-db`
- **Database ID:** `2e11b66f-19e1-400f-920b-65d98250a19f`
- **Region:** OC (Melbourne)

Apply schema:
```bash
npx wrangler d1 execute campscout-db --remote --file=../schema.sql
```

---

## Needed to complete (manual steps)

1. **Resend API key** — Add to Cloudflare Pages secrets as `RESEND_API_KEY` to enable watch alert emails
2. **Cron scraper** — Set up a Cloudflare Worker or cron job to call the scraper every 2 hours and push data to D1
3. **Custom domain** — Set `campscout.com.au` or similar via Cloudflare Pages custom domains

---

## Technical notes

- **Booking platform:** Parks Victoria uses BookEasy/ImpartMedia at `bookings.parks.vic.gov.au`
- **Availability endpoint:** `GET /book/<slug>?option=com_bookeasy&view=details&id=<operatorId>&Itemid=421&tmpl=ajaxrequest` (requires session cookie from main page)
- **Known campgrounds:** Lake Elizabeth (operatorId=86225), Hammonds, Big Hill
- **Scrape interval:** Every 2 hours via cron trigger

---

## Stack

- **Frontend:** Next.js 15, Tailwind CSS, TypeScript
- **Hosting:** Cloudflare Pages
- **Database:** Cloudflare D1 (SQLite at the edge)
- **Scraper:** Python 3, requests, BeautifulSoup4
