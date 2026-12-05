"use client";

import { AvailabilityRecord } from "@/lib/types";
import { formatDate } from "@/lib/availability";

interface Props {
  records: AvailabilityRecord[];
  checkin?: string;
  checkout?: string;
}

export default function AvailabilityGrid({ records, checkin, checkout }: Props) {
  if (!records.length) {
    return (
      <div className="text-bark-500 text-sm py-6 text-center">
        No availability data yet. Run the scraper to populate.
      </div>
    );
  }

  // Get unique dates and site names
  const allDates = Array.from(new Set(records.map((r) => r.date))).sort();
  const allSites = Array.from(new Set(records.map((r) => r.site_name))).sort();

  // Filter dates if range provided
  const dates = allDates.filter((d) => {
    if (checkin && d < checkin) return false;
    if (checkout && d >= checkout) return false;
    return true;
  });

  if (!dates.length || !allSites.length) {
    return (
      <div className="text-bark-500 text-sm py-6 text-center">
        No availability data for selected date range.
      </div>
    );
  }

  // Build lookup
  const avail = new Map<string, boolean>();
  for (const r of records) {
    avail.set(`${r.site_name}::${r.date}`, r.available === 1);
  }

  return (
    <div className="avail-grid-scroll">
      <table className="text-xs border-collapse min-w-full">
        <thead>
          <tr>
            <th className="sticky left-0 bg-bark-50 z-10 text-left font-semibold text-bark-600 px-3 py-2 border-b border-bark-200 min-w-[120px]">
              Site
            </th>
            {dates.map((date) => (
              <th
                key={date}
                className="font-medium text-bark-500 px-1 py-2 border-b border-bark-200 min-w-[36px] text-center"
                title={formatDate(date)}
              >
                <div className="writing-mode-vertical sm:writing-mode-horizontal">
                  {new Date(date + "T00:00:00").toLocaleDateString("en-AU", {
                    month: "numeric",
                    day: "numeric",
                  })}
                </div>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {allSites.map((site, si) => (
            <tr key={site} className={si % 2 === 0 ? "bg-white" : "bg-bark-50/50"}>
              <td className="sticky left-0 bg-inherit z-10 font-medium text-bark-700 px-3 py-1.5 border-r border-bark-100 whitespace-nowrap">
                {site}
              </td>
              {dates.map((date) => {
                const key = `${site}::${date}`;
                const known = avail.has(key);
                const available = avail.get(key);
                return (
                  <td key={date} className="p-0.5 text-center">
                    <div
                      className={`w-7 h-6 rounded mx-auto transition-opacity ${
                        !known
                          ? "bg-bark-100"
                          : available
                          ? "bg-forest-500"
                          : "bg-red-400"
                      }`}
                      title={
                        !known
                          ? "No data"
                          : available
                          ? `${site} available ${formatDate(date)}`
                          : `${site} unavailable ${formatDate(date)}`
                      }
                    />
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
      <div className="flex gap-4 mt-3 text-xs text-bark-500 px-1">
        <span className="flex items-center gap-1.5">
          <span className="w-3 h-3 rounded bg-forest-500 inline-block" />
          Available
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-3 h-3 rounded bg-red-400 inline-block" />
          Unavailable
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-3 h-3 rounded bg-bark-200 inline-block" />
          No data
        </span>
      </div>
    </div>
  );
}
