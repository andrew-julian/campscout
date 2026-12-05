import Link from "next/link";
import { Campground } from "@/lib/types";
import { getLastCheckedLabel } from "@/lib/availability";

interface Props {
  campground: Campground;
  availableSites?: number;
  totalSites?: number;
  showDetail?: boolean;
}

export default function CampgroundCard({
  campground,
  availableSites,
  totalSites,
  showDetail = false,
}: Props) {
  const lastChecked = getLastCheckedLabel(campground.last_scraped_at);
  const hasData = campground.operator_id !== null;

  return (
    <div className="card hover:shadow-md transition-shadow duration-200">
      <div className="p-5">
        <div className="flex items-start justify-between gap-3 mb-3">
          <div>
            <h3 className="font-display font-semibold text-bark-900 text-lg leading-tight">
              {campground.name}
            </h3>
            {campground.region && (
              <p className="text-sm text-bark-500 mt-0.5">{campground.region}</p>
            )}
          </div>
          <div className="flex flex-col items-end gap-1.5 shrink-0">
            {typeof availableSites === "number" ? (
              <span
                className={
                  availableSites > 0 ? "badge-available" : "badge-unavailable"
                }
              >
                {availableSites > 0 ? (
                  <>
                    <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                    </svg>
                    {availableSites} site{availableSites !== 1 ? "s" : ""} available
                  </>
                ) : (
                  <>
                    <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                    </svg>
                    No availability
                  </>
                )}
              </span>
            ) : !hasData ? (
              <span className="badge-partial">
                <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                </svg>
                Not yet scraped
              </span>
            ) : null}
          </div>
        </div>

        {campground.site_types && campground.site_types.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mb-3">
            {campground.site_types.map((type) => (
              <span
                key={type}
                className="bg-bark-100 text-bark-600 text-xs px-2 py-0.5 rounded-full font-medium"
              >
                {type}
              </span>
            ))}
            {campground.dog_friendly && (
              <span className="bg-earth-100 text-earth-700 text-xs px-2 py-0.5 rounded-full font-medium">
                🐕 Dog-friendly
              </span>
            )}
          </div>
        )}

        <div className="flex items-center justify-between pt-3 border-t border-bark-100">
          <p className="text-xs text-bark-400">
            {campground.last_scraped_at ? (
              <>Last checked: {lastChecked}</>
            ) : (
              "Not yet scraped"
            )}
          </p>
          <div className="flex gap-2">
            {showDetail && (
              <Link
                href={`/campground/${campground.slug}`}
                className="text-xs font-medium text-forest-700 hover:text-forest-800 hover:underline"
              >
                View grid →
              </Link>
            )}
            <a
              href={campground.url || `https://bookings.parks.vic.gov.au/book/${campground.slug}`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs font-medium text-forest-700 hover:text-forest-800 hover:underline"
            >
              Book on Parks Vic ↗
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
