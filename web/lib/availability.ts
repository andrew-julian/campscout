import { AvailabilityRecord, SiteResult, CampgroundResult, Campground } from "./types";

/**
 * Find consecutive blocks of available nights for a site.
 */
export function findConsecutiveBlocks(
  dates: { date: string; available: boolean }[],
  minNights: number
): string[][] {
  const blocks: string[][] = [];
  let current: string[] = [];

  for (const { date, available } of dates) {
    if (available) {
      current.push(date);
    } else {
      if (current.length >= minNights) {
        blocks.push([...current]);
      }
      current = [];
    }
  }
  if (current.length >= minNights) {
    blocks.push([...current]);
  }

  return blocks;
}

/**
 * Group availability records by site name and build SiteResult objects.
 */
export function buildSiteResults(
  records: AvailabilityRecord[],
  checkin: string,
  checkout: string,
  minNights: number
): SiteResult[] {
  // Group by site name
  const bySite = new Map<string, Map<string, boolean>>();

  for (const record of records) {
    if (record.date >= checkin && record.date < checkout) {
      if (!bySite.has(record.site_name)) {
        bySite.set(record.site_name, new Map());
      }
      bySite.get(record.site_name)!.set(record.date, record.available === 1);
    }
  }

  const results: SiteResult[] = [];

  for (const [siteName, dateMap] of Array.from(bySite.entries())) {
    // Build sorted date array
    const dates = Array.from(dateMap.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([date, available]) => ({ date, available }));

    const consecutive = findConsecutiveBlocks(dates, minNights);

    // Only include sites that have at least one valid block
    if (consecutive.length > 0 || minNights === 1) {
      results.push({
        site_name: siteName,
        dates,
        consecutive_available: consecutive,
      });
    }
  }

  return results.sort((a, b) => a.site_name.localeCompare(b.site_name));
}

/**
 * Build a Parks Victoria booking URL for a campground.
 */
export function buildBookingUrl(campground: Campground, checkin?: string): string {
  const base = campground.url || `https://bookings.parks.vic.gov.au/book/${campground.slug}`;
  if (checkin) {
    return `${base}?date=${checkin}`;
  }
  return base;
}

/**
 * Format a date for display.
 */
export function formatDate(dateStr: string): string {
  const d = new Date(dateStr + "T00:00:00");
  return d.toLocaleDateString("en-AU", { weekday: "short", day: "numeric", month: "short" });
}

/**
 * Format a date range.
 */
export function formatDateRange(checkin: string, checkout: string): string {
  return `${formatDate(checkin)} → ${formatDate(checkout)}`;
}

/**
 * Get a relative "last checked" label.
 */
export function getLastCheckedLabel(scrapedAt: string | null): string {
  if (!scrapedAt) return "Never scraped";
  const now = Date.now();
  const then = new Date(scrapedAt).getTime();
  const diffMs = now - then;
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMins / 60);
  const diffDays = Math.floor(diffHours / 24);

  if (diffMins < 2) return "Just now";
  if (diffMins < 60) return `${diffMins} minutes ago`;
  if (diffHours < 24) return `${diffHours} hour${diffHours !== 1 ? "s" : ""} ago`;
  return `${diffDays} day${diffDays !== 1 ? "s" : ""} ago`;
}

/**
 * Calculate nights between two dates.
 */
export function calcNights(checkin: string, checkout: string): number {
  const a = new Date(checkin).getTime();
  const b = new Date(checkout).getTime();
  return Math.round((b - a) / 86400000);
}

/**
 * Add days to a date string.
 */
export function addDays(dateStr: string, days: number): string {
  const d = new Date(dateStr + "T00:00:00");
  d.setDate(d.getDate() + days);
  return d.toISOString().split("T")[0];
}

/**
 * Get today's date as YYYY-MM-DD.
 */
export function today(): string {
  return new Date().toISOString().split("T")[0];
}
