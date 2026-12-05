export const runtime = "edge";

import { Suspense } from "react";
import SearchForm from "@/components/SearchForm";
import ResultsList from "./ResultsList";

export const metadata = {
  title: "Search Results",
};

interface PageProps {
  searchParams: Promise<{
    checkin?: string;
    checkout?: string;
    region?: string;
    site_type?: string;
    dog_friendly?: string;
  }>;
}

export default async function ResultsPage({ searchParams }: PageProps) {
  const { checkin, checkout, region, site_type, dog_friendly } = await searchParams;

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Search bar */}
      <div className="bg-white rounded-2xl shadow-sm border border-bark-100 p-4 sm:p-5 mb-8">
        <SearchForm compact />
      </div>

      {/* Results */}
      <Suspense fallback={<ResultsSkeleton />}>
        <ResultsList
          checkin={checkin || ""}
          checkout={checkout || ""}
          region={region}
          siteType={site_type}
          dogFriendly={dog_friendly === "1"}
        />
      </Suspense>
    </div>
  );
}

function ResultsSkeleton() {
  return (
    <div className="space-y-4">
      {[1, 2, 3].map((i) => (
        <div key={i} className="card p-6 animate-pulse">
          <div className="h-5 bg-bark-200 rounded w-48 mb-3" />
          <div className="h-4 bg-bark-100 rounded w-32 mb-6" />
          <div className="space-y-2">
            <div className="h-3 bg-bark-100 rounded w-full" />
            <div className="h-3 bg-bark-100 rounded w-5/6" />
          </div>
        </div>
      ))}
    </div>
  );
}
