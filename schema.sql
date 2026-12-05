-- CampScout D1 Schema

CREATE TABLE IF NOT EXISTS campgrounds (
  slug TEXT PRIMARY KEY,
  name TEXT,
  operator_id INTEGER,
  control_id INTEGER,
  url TEXT,
  region TEXT,
  dog_friendly INTEGER DEFAULT 0,
  site_types TEXT,
  last_scraped_at TEXT
);

CREATE TABLE IF NOT EXISTS availability (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  campground_slug TEXT,
  site_name TEXT,
  date TEXT,
  available INTEGER,
  scraped_at TEXT,
  UNIQUE(campground_slug, site_name, date)
);

CREATE TABLE IF NOT EXISTS watches (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  email TEXT,
  checkin TEXT,
  checkout TEXT,
  min_nights INTEGER,
  dog_friendly INTEGER DEFAULT 0,
  regions TEXT,
  created_at TEXT,
  last_notified_at TEXT
);

-- Indexes for common queries
CREATE INDEX IF NOT EXISTS idx_availability_slug ON availability(campground_slug);
CREATE INDEX IF NOT EXISTS idx_availability_date ON availability(date);
CREATE INDEX IF NOT EXISTS idx_availability_slug_date ON availability(campground_slug, date);
CREATE INDEX IF NOT EXISTS idx_watches_email ON watches(email);

-- Seed known campgrounds
INSERT OR IGNORE INTO campgrounds (slug, name, operator_id, control_id, url, region) VALUES
  ('lake-elizabeth-campground', 'Lake Elizabeth Campground', 86225, 114, 'https://bookings.parks.vic.gov.au/book/lake-elizabeth-campground', 'Otway Ranges'),
  ('hammonds-campground', 'Hammonds Campground', NULL, NULL, 'https://bookings.parks.vic.gov.au/book/hammonds-campground', 'Otway Ranges'),
  ('big-hill-campground', 'Big Hill Campground', NULL, NULL, 'https://bookings.parks.vic.gov.au/book/big-hill-campground', 'Grampians');
