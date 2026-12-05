import { Campground, AvailabilityRecord, Watch, D1Database } from "./types";

// D1 binding is injected via Cloudflare Pages runtime
// In dev, we use static JSON data

export async function getCampgrounds(db?: D1Database): Promise<Campground[]> {
  if (db) {
    const result = await db
      .prepare("SELECT * FROM campgrounds ORDER BY name ASC")
      .all<Campground>();
    return result.results;
  }
  // Dev fallback: load from static JSON
  return getStaticCampgrounds();
}

export async function getCampground(slug: string, db?: D1Database): Promise<Campground | null> {
  if (db) {
    return db
      .prepare("SELECT * FROM campgrounds WHERE slug = ?")
      .bind(slug)
      .first<Campground>();
  }
  const campgrounds = await getStaticCampgrounds();
  return campgrounds.find((c) => c.slug === slug) ?? null;
}

export async function getAvailability(
  slug: string,
  db?: D1Database
): Promise<AvailabilityRecord[]> {
  if (db) {
    const result = await db
      .prepare(
        "SELECT * FROM availability WHERE campground_slug = ? ORDER BY site_name, date ASC"
      )
      .bind(slug)
      .all<AvailabilityRecord>();
    return result.results;
  }
  return getStaticAvailability(slug);
}

export async function searchAvailability(
  checkin: string,
  checkout: string,
  db?: D1Database
): Promise<AvailabilityRecord[]> {
  if (db) {
    const result = await db
      .prepare(
        `SELECT * FROM availability 
         WHERE date >= ? AND date < ? 
         ORDER BY campground_slug, site_name, date ASC`
      )
      .bind(checkin, checkout)
      .all<AvailabilityRecord>();
    return result.results;
  }
  return [];
}

export async function createWatch(watch: Omit<Watch, "id">, db?: D1Database): Promise<boolean> {
  if (!db) return false;
  try {
    await db
      .prepare(
        `INSERT INTO watches (email, checkin, checkout, min_nights, dog_friendly, regions, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?)`
      )
      .bind(
        watch.email,
        watch.checkin,
        watch.checkout,
        watch.min_nights,
        watch.dog_friendly ? 1 : 0,
        watch.regions,
        new Date().toISOString()
      )
      .run();
    return true;
  } catch {
    return false;
  }
}

// Static data helpers for dev/build
async function getStaticCampgrounds(): Promise<Campground[]> {
  return [
    {
      slug: "lake-elizabeth-campground",
      name: "Lake Elizabeth Campground",
      operator_id: 86225,
      control_id: 114,
      url: "https://bookings.parks.vic.gov.au/book/lake-elizabeth-campground",
      last_scraped_at: null,
      region: "Otway Ranges",
      dog_friendly: false,
      site_types: ["tent", "walk-in"],
    },
    {
      slug: "hammonds-campground",
      name: "Hammonds Campground",
      operator_id: null,
      control_id: null,
      url: "https://bookings.parks.vic.gov.au/book/hammonds-campground",
      last_scraped_at: null,
      region: "Otway Ranges",
      dog_friendly: false,
      site_types: ["tent"],
    },
    {
      slug: "big-hill-campground",
      name: "Big Hill Campground",
      operator_id: null,
      control_id: null,
      url: "https://bookings.parks.vic.gov.au/book/big-hill-campground",
      last_scraped_at: null,
      region: "Grampians",
      dog_friendly: false,
      site_types: ["tent", "caravan"],
    },
  ];
}

async function getStaticAvailability(slug: string): Promise<AvailabilityRecord[]> {
  // Return empty array in dev — real data comes from scraper
  return [];
}
