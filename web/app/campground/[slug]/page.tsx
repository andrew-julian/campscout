export const runtime = "edge";

import { getCampground, getAvailability } from "@/lib/db";
import { getLastCheckedLabel, today, addDays } from "@/lib/availability";
import AvailabilityGrid from "@/components/AvailabilityGrid";
import SearchForm from "@/components/SearchForm";
import Link from "next/link";
import { notFound } from "next/navigation";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: PageProps) {
  const { slug } = await params;
  const campground = await getCampground(slug);
  if (!campground) return { title: "Campground Not Found" };
  return {
    title: `${campground.name} — Availability`,
    description: `Check availability at ${campground.name}. Book directly through Parks Victoria.`,
  };
}

export default async function CampgroundPage({ params }: PageProps) {
  const { slug } = await params;
  const campground = await getCampground(slug);
  if (!campground) notFound();

  const records = await getAvailability(slug);
  const checkin = today();
  const checkout = addDays(today(), 30);

  const totalDates = new Set(records.map((r) => r.date)).size;
  const totalSites = new Set(records.map((r) => r.site_name)).size;
  const availableCount = records.filter((r) => r.available === 1).length;

  const bookingUrl = campground.url || `https://bookings.parks.vic.gov.au/book/${campground.slug}`;

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-2 text-sm text-bark-400 mb-6">
        <Link href="/campgrounds" className="hover:text-bark-700">Coverage</Link>
        <span>/</span>
        <span className="text-bark-700">{campground.name}</span>
      </nav>

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 mb-8">
        <div>
          <h1 className="font-display font-bold text-3xl text-forest-800 mb-1">
            {campground.name}
          </h1>
          <div className="flex flex-wrap gap-2 items-center mt-2">
            {campground.region && (
              <span className="text-sm text-bark-500 flex items-center gap-1">
                📍 {campground.region}
              </span>
            )}
            {campground.site_types?.map((type) => (
              <span
                key={type}
                className="bg-bark-100 text-bark-600 text-xs px-2.5 py-1 rounded-full font-medium"
              >
                {type}
              </span>
            ))}
            {campground.dog_friendly && (
              <span className="bg-earth-100 text-earth-700 text-xs px-2.5 py-1 rounded-full font-medium">
                🐕 Dog-friendly
              </span>
            )}
          </div>
        </div>
        <a
          href={bookingUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="btn-primary shrink-0"
        >
          Book on Parks Victoria ↗
        </a>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-8">
        <div className="card p-4 text-center">
          <div className="text-2xl font-display font-bold text-forest-700">{totalSites}</div>
          <div className="text-xs text-bark-500 mt-0.5">Sites tracked</div>
        </div>
        <div className="card p-4 text-center">
          <div className="text-2xl font-display font-bold text-forest-700">{totalDates}</div>
          <div className="text-xs text-bark-500 mt-0.5">Dates tracked</div>
        </div>
        <div className="card p-4 text-center">
          <div className="text-2xl font-display font-bold text-forest-700">{availableCount}</div>
          <div className="text-xs text-bark-500 mt-0.5">Available slots</div>
        </div>
        <div className="card p-4 text-center">
          <div className="text-sm font-semibold text-bark-600">
            {getLastCheckedLabel(campground.last_scraped_at)}
          </div>
          <div className="text-xs text-bark-500 mt-0.5">Last scraped</div>
        </div>
      </div>

      {/* Quick search for this campground */}
      <div className="card p-5 mb-8">
        <h2 className="font-display font-semibold text-lg text-forest-800 mb-4">
          Search availability at this campground
        </h2>
        <SearchForm compact />
      </div>

      {/* Availability grid */}
      <div className="card p-5 mb-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-display font-semibold text-lg text-forest-800">
            Availability Grid
          </h2>
          <p className="text-xs text-bark-400">Next 30 days</p>
        </div>
        {records.length > 0 ? (
          <AvailabilityGrid records={records} checkin={checkin} checkout={checkout} />
        ) : (
          <div className="text-center py-10">
            <div className="text-4xl mb-3">📊</div>
            <p className="text-bark-500 font-medium mb-1">No availability data yet</p>
            <p className="text-bark-400 text-sm">
              {campground.operator_id
                ? "The scraper hasn't run for this campground yet. Check back soon."
                : "This campground is pending integration. operatorId not yet discovered."}
            </p>
            {!campground.operator_id && (
              <p className="text-bark-400 text-sm mt-2">
                <strong>operatorId:</strong> unknown ·{" "}
                <a
                  href={bookingUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-forest-600 hover:underline"
                >
                  Check Parks Vic directly ↗
                </a>
              </p>
            )}
          </div>
        )}
      </div>

      {/* Technical info */}
      {campground.operator_id && (
        <details className="text-sm text-bark-500 mt-4">
          <summary className="cursor-pointer hover:text-bark-700 font-medium">Technical details</summary>
          <div className="mt-2 bg-bark-50 rounded-lg p-4 font-mono text-xs space-y-1">
            <div>slug: {campground.slug}</div>
            <div>operatorId: {campground.operator_id}</div>
            <div>controlId: {campground.control_id}</div>
            <div>url: {bookingUrl}</div>
          </div>
        </details>
      )}
    </div>
  );
}
