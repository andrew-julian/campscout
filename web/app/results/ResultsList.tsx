import Link from "next/link";
import { getCampgrounds, searchAvailability } from "@/lib/db";
import { buildSiteResults, buildBookingUrl, formatDateRange, getLastCheckedLabel, calcNights } from "@/lib/availability";
import { CampgroundResult } from "@/lib/types";

interface Props {
  checkin: string;
  checkout: string;
  region?: string;
  siteType?: string;
  dogFriendly?: boolean;
}

export default async function ResultsList({ checkin, checkout, region, siteType, dogFriendly }: Props) {
  if (!checkin || !checkout) {
    return (
      <div className="text-center py-20">
        <div className="text-5xl mb-4">🗓️</div>
        <p className="text-bark-500">Please enter check-in and check-out dates to search.</p>
      </div>
    );
  }

  const nights = calcNights(checkin, checkout);
  if (nights <= 0) {
    return (
      <div className="text-center py-20">
        <div className="text-5xl mb-4">❌</div>
        <p className="text-bark-500">Check-out must be after check-in.</p>
      </div>
    );
  }

  const [campgrounds, records] = await Promise.all([
    getCampgrounds(),
    searchAvailability(checkin, checkout),
  ]);

  // Filter campgrounds
  const filtered = campgrounds.filter((cg) => {
    if (region && cg.region !== region) return false;
    if (dogFriendly && !cg.dog_friendly) return false;
    if (siteType && siteType !== "Any Type") {
      const type = siteType.toLowerCase().split("/")[0].split(" ")[0];
      if (!cg.site_types?.some((t) => t.toLowerCase().includes(type))) return false;
    }
    return true;
  });

  // Build results per campground
  const results: CampgroundResult[] = filtered.map((cg) => {
    const cgRecords = records.filter((r) => r.campground_slug === cg.slug);
    const sites = buildSiteResults(cgRecords, checkin, checkout, nights);
    const lastRecord = cgRecords.sort((a, b) => b.scraped_at.localeCompare(a.scraped_at))[0];
    return {
      campground: cg,
      sites,
      booking_url: buildBookingUrl(cg, checkin),
      last_checked: lastRecord?.scraped_at || cg.last_scraped_at || "",
    };
  });

  // Sort: campgrounds with available sites first
  results.sort((a, b) => {
    const aAvail = a.sites.length > 0 ? 1 : 0;
    const bAvail = b.sites.length > 0 ? 1 : 0;
    return bAvail - aAvail;
  });

  const hasResults = results.some((r) => r.sites.length > 0);

  return (
    <div>
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
        <div>
          <h1 className="font-display font-bold text-2xl text-forest-800">
            {formatDateRange(checkin, checkout)}
          </h1>
          <p className="text-bark-500 text-sm mt-1">
            {nights} night{nights !== 1 ? "s" : ""}
            {region ? ` · ${region}` : ""}
            {dogFriendly ? " · 🐕 Dog-friendly" : ""}
            {" · "}{filtered.length} campground{filtered.length !== 1 ? "s" : ""} searched
          </p>
        </div>
        <Link href="/watch" className="btn-secondary text-sm shrink-0">
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
          </svg>
          Watch for openings
        </Link>
      </div>

      {!hasResults && (
        <div className="card p-10 text-center mb-6">
          <div className="text-5xl mb-4">🌲</div>
          <h2 className="font-display font-semibold text-xl text-bark-700 mb-2">
            No consecutive availability found
          </h2>
          <p className="text-bark-500 text-sm max-w-md mx-auto mb-5">
            We couldn&apos;t find sites with {nights} consecutive available nights in your selected range.
            Try adjusting your dates or set a watch alert to be notified when something opens up.
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            <Link href="/" className="btn-secondary text-sm">
              Adjust search
            </Link>
            <Link href="/watch" className="btn-primary text-sm">
              Set watch alert
            </Link>
          </div>
        </div>
      )}

      {/* Coverage notice */}
      <div className="bg-earth-50 border border-earth-200 rounded-xl px-4 py-3 mb-6 flex gap-3 items-start text-sm">
        <span className="text-lg shrink-0">ℹ️</span>
        <span className="text-earth-800">
          <strong>Coverage:</strong> Results only include campgrounds in our{" "}
          <Link href="/campgrounds" className="underline font-medium hover:text-earth-900">
            coverage register
          </Link>
          . Campgrounds not listed here are outside CampScout&apos;s scope — check Parks Victoria directly.
        </span>
      </div>

      {/* Results list */}
      <div className="space-y-4">
        {results.map(({ campground, sites, booking_url, last_checked }) => (
          <div key={campground.slug} className="card overflow-visible">
            {/* Header */}
            <div className="p-5 border-b border-bark-100">
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <h2 className="font-display font-semibold text-xl text-bark-900">
                      {campground.name}
                    </h2>
                    {sites.length > 0 ? (
                      <span className="badge-available">
                        <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                        </svg>
                        {sites.length} site{sites.length !== 1 ? "s" : ""} available
                      </span>
                    ) : campground.operator_id ? (
                      <span className="badge-unavailable">No availability</span>
                    ) : (
                      <span className="badge-partial">Not yet scraped</span>
                    )}
                  </div>
                  {campground.region && (
                    <p className="text-sm text-bark-500 mt-1">{campground.region}</p>
                  )}
                </div>
                <div className="flex gap-2 items-center shrink-0">
                  <Link
                    href={`/campground/${campground.slug}`}
                    className="text-xs text-forest-600 hover:text-forest-800 hover:underline font-medium"
                  >
                    Full grid →
                  </Link>
                  <a
                    href={booking_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-primary text-sm py-2"
                  >
                    Book on Parks Vic ↗
                  </a>
                </div>
              </div>
            </div>

            {/* Sites */}
            {sites.length > 0 && (
              <div className="divide-y divide-bark-100">
                {sites.map((site) => (
                  <div key={site.site_name} className="px-5 py-4">
                    <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4">
                      <div className="font-medium text-bark-800 text-sm w-full sm:w-40 shrink-0">
                        {site.site_name}
                      </div>
                      <div className="flex flex-wrap gap-2 flex-1">
                        {site.consecutive_available.map((block, bi) => (
                          <span
                            key={bi}
                            className="bg-forest-50 border border-forest-200 text-forest-700 text-xs px-2.5 py-1 rounded-lg font-medium"
                          >
                            {block.length} night{block.length !== 1 ? "s" : ""} from {
                              new Date(block[0] + "T00:00:00").toLocaleDateString("en-AU", {
                                day: "numeric",
                                month: "short",
                              })
                            }
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Footer */}
            <div className="px-5 py-3 bg-bark-50 border-t border-bark-100">
              <p className="text-xs text-bark-400">
                {last_checked
                  ? `Last checked: ${getLastCheckedLabel(last_checked)}`
                  : "Data not yet available"}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
