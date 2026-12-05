"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { today, addDays } from "@/lib/availability";

const REGIONS = [
  "All Regions",
  "Grampians",
  "Otway Ranges",
  "Alpine Region",
  "Gippsland",
  "Mornington Peninsula",
  "Yarra Ranges",
  "Murray Region",
  "Far East Gippsland",
];

const SITE_TYPES = ["Any Type", "Tent", "Caravan/Campervan", "Walk-in", "Hut/Shelter"];

export default function SearchForm({ compact = false }: { compact?: boolean }) {
  const router = useRouter();
  const defaultCheckin = addDays(today(), 7);
  const defaultCheckout = addDays(today(), 9);

  const [checkin, setCheckin] = useState(defaultCheckin);
  const [checkout, setCheckout] = useState(defaultCheckout);
  const [region, setRegion] = useState("All Regions");
  const [siteType, setSiteType] = useState("Any Type");
  const [dogFriendly, setDogFriendly] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams({
      checkin,
      checkout,
      ...(region !== "All Regions" && { region }),
      ...(siteType !== "Any Type" && { site_type: siteType }),
      ...(dogFriendly && { dog_friendly: "1" }),
    });
    router.push(`/results?${params.toString()}`);
  };

  if (compact) {
    return (
      <form onSubmit={handleSubmit} className="flex flex-wrap gap-3 items-end">
        <div className="flex-1 min-w-[140px]">
          <label className="block text-xs font-medium text-bark-600 mb-1">Check-in</label>
          <input
            type="date"
            value={checkin}
            min={today()}
            onChange={(e) => setCheckin(e.target.value)}
            className="input-field"
            required
          />
        </div>
        <div className="flex-1 min-w-[140px]">
          <label className="block text-xs font-medium text-bark-600 mb-1">Check-out</label>
          <input
            type="date"
            value={checkout}
            min={checkin}
            onChange={(e) => setCheckout(e.target.value)}
            className="input-field"
            required
          />
        </div>
        <button type="submit" className="btn-primary">
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          Search
        </button>
      </form>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-semibold text-bark-700 mb-1.5">
            Check-in Date
          </label>
          <input
            type="date"
            value={checkin}
            min={today()}
            onChange={(e) => {
              setCheckin(e.target.value);
              if (e.target.value >= checkout) {
                setCheckout(addDays(e.target.value, 2));
              }
            }}
            className="input-field"
            required
          />
        </div>
        <div>
          <label className="block text-sm font-semibold text-bark-700 mb-1.5">
            Check-out Date
          </label>
          <input
            type="date"
            value={checkout}
            min={addDays(checkin, 1)}
            onChange={(e) => setCheckout(e.target.value)}
            className="input-field"
            required
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-semibold text-bark-700 mb-1.5">
            Region
          </label>
          <select
            value={region}
            onChange={(e) => setRegion(e.target.value)}
            className="input-field"
          >
            {REGIONS.map((r) => (
              <option key={r} value={r}>{r}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-sm font-semibold text-bark-700 mb-1.5">
            Site Type
          </label>
          <select
            value={siteType}
            onChange={(e) => setSiteType(e.target.value)}
            className="input-field"
          >
            {SITE_TYPES.map((t) => (
              <option key={t} value={t}>{t}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <button
          type="button"
          role="switch"
          aria-checked={dogFriendly}
          onClick={() => setDogFriendly(!dogFriendly)}
          className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-forest-500 focus:ring-offset-2 ${
            dogFriendly ? "bg-forest-600" : "bg-bark-200"
          }`}
        >
          <span
            className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform duration-200 ${
              dogFriendly ? "translate-x-6" : "translate-x-1"
            }`}
          />
        </button>
        <label className="text-sm font-medium text-bark-700 cursor-pointer select-none" onClick={() => setDogFriendly(!dogFriendly)}>
          🐕 Dog-friendly sites only
        </label>
      </div>

      <button type="submit" className="btn-primary w-full justify-center py-3 text-base">
        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
        </svg>
        Find Available Campsites
      </button>
    </form>
  );
}
