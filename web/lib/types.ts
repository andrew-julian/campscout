export interface Campground {
  slug: string;
  name: string;
  operator_id: number | null;
  control_id: number | null;
  url: string;
  last_scraped_at: string | null;
  region?: string;
  dog_friendly?: boolean;
  site_types?: string[];
}

export interface AvailabilityRecord {
  campground_slug: string;
  site_name: string;
  date: string; // YYYY-MM-DD
  available: 0 | 1;
  scraped_at: string;
}

export interface CampgroundAvailability {
  slug: string;
  name: string;
  scraped_at: string;
  records: AvailabilityRecord[];
}

export interface SearchParams {
  checkin: string;
  checkout: string;
  nights: number;
  region?: string;
  dog_friendly?: boolean;
  site_type?: string;
}

export interface SiteResult {
  site_name: string;
  dates: { date: string; available: boolean }[];
  consecutive_available: string[][]; // arrays of consecutive available dates
}

export interface CampgroundResult {
  campground: Campground;
  sites: SiteResult[];
  booking_url: string;
  last_checked: string;
}

export interface Watch {
  id?: number;
  email: string;
  checkin: string;
  checkout: string;
  min_nights: number;
  dog_friendly: boolean;
  regions: string;
  created_at?: string;
  last_notified_at?: string;
}

export interface D1Database {
  prepare(query: string): D1PreparedStatement;
  exec(query: string): Promise<D1ExecResult>;
}

export interface D1PreparedStatement {
  bind(...values: unknown[]): D1PreparedStatement;
  first<T = Record<string, unknown>>(colName?: string): Promise<T | null>;
  run(): Promise<D1Result>;
  all<T = Record<string, unknown>>(): Promise<D1Result<T>>;
}

export interface D1Result<T = Record<string, unknown>> {
  results: T[];
  success: boolean;
  meta: Record<string, unknown>;
}

export interface D1ExecResult {
  count: number;
  duration: number;
}
