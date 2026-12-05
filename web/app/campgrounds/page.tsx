export const runtime = "edge";

import { getCampgrounds } from "@/lib/db";
import { getLastCheckedLabel } from "@/lib/availability";
import Link from "next/link";

export const metadata = {
  title: "Coverage Register — All Campgrounds",
  description: "Full list of Parks Victoria campgrounds in CampScout's coverage register.",
};

export default async function CampgroundsPage() {
  const campgrounds = await getCampgrounds();
  const scraped = campgrounds.filter((c) => c.operator_id !== null);
  const pending = campgrounds.filter((c) => c.operator_id === null);

  // Group by region
  const byRegion = new Map<string, typeof campgrounds>();
  for (const cg of campgrounds) {
    const region = cg.region || "Other";
    if (!byRegion.has(region)) byRegion.set(region, []);
    byRegion.get(region)!.push(cg);
  }
  const sortedRegions = Array.from(byRegion.keys()).sort();

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      {/* Header */}
      <div className="mb-8">
        <h1 className="font-display font-bold text-3xl text-forest-800 mb-2">
          Coverage Register
        </h1>
        <p className="text-bark-600 max-w-2xl">
          Every campground CampScout knows about is listed here. If a campground is not listed,
          we have no data for it —{" "}
          <strong>the absence of a campground does not mean it is unavailable.</strong>
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 mb-8">
        <div className="card p-4 text-center">
          <div className="text-3xl font-display font-bold text-forest-700">{campgrounds.length}</div>
          <div className="text-sm text-bark-500 mt-1">Total campgrounds</div>
        </div>
        <div className="card p-4 text-center">
          <div className="text-3xl font-display font-bold text-forest-700">{scraped.length}</div>
          <div className="text-sm text-bark-500 mt-1">With live data</div>
        </div>
        <div className="card p-4 text-center col-span-2 sm:col-span-1">
          <div className="text-3xl font-display font-bold text-earth-600">{pending.length}</div>
          <div className="text-sm text-bark-500 mt-1">Pending scrape</div>
        </div>
      </div>

      {/* Important notice */}
      <div className="bg-earth-50 border border-earth-200 rounded-xl px-5 py-4 mb-8 flex gap-3 items-start">
        <span className="text-xl shrink-0">⚠️</span>
        <div className="text-sm text-earth-800">
          <strong>Important:</strong> CampScout only covers campgrounds in this register.
          Parks Victoria has many campgrounds not listed here — some don&apos;t use the online booking
          system, some are walk-in only, and some haven&apos;t been added to our scraper yet.
          Always verify on{" "}
          <a
            href="https://www.parks.vic.gov.au/places-to-see/parks"
            target="_blank"
            rel="noopener noreferrer"
            className="underline font-medium"
          >
            Parks Victoria ↗
          </a>
          .
        </div>
      </div>

      {/* Campground list by region */}
      <div className="space-y-8">
        {sortedRegions.map((region) => {
          const regionCampgrounds = byRegion.get(region)!;
          return (
            <div key={region}>
              <h2 className="font-display font-semibold text-xl text-forest-800 mb-3 flex items-center gap-2">
                <span className="text-bark-400 text-base">📍</span>
                {region}
                <span className="text-sm font-normal text-bark-400">
                  ({regionCampgrounds.length})
                </span>
              </h2>
              <div className="card divide-y divide-bark-100">
                {regionCampgrounds.map((cg) => (
                  <div key={cg.slug} className="px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-medium text-bark-900">{cg.name}</span>
                        {cg.operator_id ? (
                          <span className="badge-available">
                            <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                              <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                            </svg>
                            Live data
                          </span>
                        ) : (
                          <span className="badge-partial">Pending</span>
                        )}
                        {cg.dog_friendly && (
                          <span className="text-xs text-bark-500">🐕</span>
                        )}
                      </div>
                      <p className="text-xs text-bark-400 mt-1">
                        {cg.last_scraped_at
                          ? `Last scraped: ${getLastCheckedLabel(cg.last_scraped_at)}`
                          : "Not yet scraped"}
                        {cg.operator_id && ` · operatorId: ${cg.operator_id}`}
                      </p>
                    </div>
                    <div className="flex gap-3 items-center shrink-0">
                      <Link
                        href={`/campground/${cg.slug}`}
                        className="text-xs text-forest-600 hover:text-forest-800 hover:underline font-medium"
                      >
                        View availability →
                      </Link>
                      <a
                        href={cg.url || `https://bookings.parks.vic.gov.au/book/${cg.slug}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs text-forest-600 hover:text-forest-800 hover:underline font-medium"
                      >
                        Parks Vic ↗
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>

      {/* Footer note */}
      <div className="mt-10 pt-8 border-t border-bark-200 text-sm text-bark-500">
        <p>
          Availability data is scraped every 2 hours.{" "}
          <strong>Coverage is limited to Parks Victoria campgrounds using the BookEasy online booking system.</strong>
        </p>
      </div>
    </div>
  );
}
