import { Metadata } from "next";
import WatchForm from "./WatchForm";

export const metadata: Metadata = {
  title: "Watch Alerts — Get notified when sites open up",
  description: "Set a watch alert and get emailed when your dates open up at Parks Victoria campgrounds.",
};

export default function WatchPage() {
  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      {/* Header */}
      <div className="text-center mb-10">
        <div className="text-5xl mb-4">🔔</div>
        <h1 className="font-display font-bold text-3xl text-forest-800 mb-3">
          Watch for Availability
        </h1>
        <p className="text-bark-600 max-w-md mx-auto">
          Set a watch alert and we&apos;ll email you when sites matching your criteria open up.
          No spam — one email when we find something.
        </p>
      </div>

      {/* Form card */}
      <div className="card p-6 sm:p-8">
        <WatchForm />
      </div>

      {/* How it works */}
      <div className="mt-10">
        <h2 className="font-display font-semibold text-lg text-forest-800 mb-4">How watch alerts work</h2>
        <div className="space-y-3">
          {[
            {
              icon: "📋",
              title: "You set your criteria",
              desc: "Choose dates, minimum nights, region, and dog-friendly preference.",
            },
            {
              icon: "🤖",
              title: "We check every 2 hours",
              desc: "CampScout re-scrapes Parks Victoria campgrounds every 2 hours around the clock.",
            },
            {
              icon: "📧",
              title: "You get one email",
              desc: "When something matches, we send you one email with links to book. We don't spam.",
            },
          ].map((item) => (
            <div key={item.title} className="flex gap-4 p-4 bg-bark-50 rounded-xl">
              <span className="text-2xl shrink-0">{item.icon}</span>
              <div>
                <div className="font-semibold text-bark-800 text-sm">{item.title}</div>
                <div className="text-bark-500 text-sm">{item.desc}</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Disclaimer */}
      <div className="mt-8 bg-earth-50 border border-earth-200 rounded-xl px-4 py-3 text-sm text-earth-700">
        <strong>Remember:</strong> CampScout only watches campgrounds in our coverage register.
        Watch alerts won&apos;t fire for campgrounds outside our scope.
      </div>
    </div>
  );
}
