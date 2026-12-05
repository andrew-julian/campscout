import SearchForm from "@/components/SearchForm";

export default function HomePage() {
  return (
    <div className="min-h-[calc(100vh-64px)] flex flex-col">
      {/* Hero */}
      <div
        className="relative flex flex-col items-center justify-center px-4 pt-24 pb-32 text-white overflow-hidden"
        style={{
          background: "linear-gradient(160deg, #2D5016 0%, #1a3010 55%, #0d1f09 100%)",
        }}
      >
        {/* Decorative background texture */}
        <div className="absolute inset-0 opacity-10"
          style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='0.4'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
          }}
        />
        <div className="relative z-10 text-center max-w-2xl">
          <div className="text-6xl mb-4">🏕️</div>
          <h1 className="font-display font-bold text-4xl sm:text-5xl mb-4 leading-tight">
            Find Your Perfect
            <span className="block text-forest-300">Campsite in Victoria</span>
          </h1>
          <p className="text-forest-200 text-lg mb-10 max-w-lg mx-auto">
            Search availability across Parks Victoria campgrounds in seconds.
            We find the gaps — you book direct.
          </p>
        </div>

        {/* Search card */}
        <div className="relative z-10 w-full max-w-2xl bg-white rounded-2xl shadow-2xl p-6 sm:p-8">
          <SearchForm />
        </div>
      </div>

      {/* How it works */}
      <section className="py-20 px-4 bg-bark-50">
        <div className="max-w-4xl mx-auto">
          <h2 className="font-display font-bold text-3xl text-forest-800 text-center mb-12">
            How CampScout works
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-8">
            {[
              {
                icon: "🔍",
                title: "Search availability",
                description:
                  "Pick your dates, region, and preferences. We scan all known Parks Victoria campgrounds at once.",
              },
              {
                icon: "📅",
                title: "See consecutive nights",
                description:
                  "We show which sites have your full stay available — no manual date-checking across multiple pages.",
              },
              {
                icon: "🎟️",
                title: "Book on Parks Vic",
                description:
                  "Found a match? We link you straight to the official Parks Victoria booking page. No middleman.",
              },
            ].map((step) => (
              <div key={step.title} className="text-center">
                <div className="text-5xl mb-4">{step.icon}</div>
                <h3 className="font-display font-semibold text-forest-800 text-lg mb-2">
                  {step.title}
                </h3>
                <p className="text-bark-600 text-sm leading-relaxed">{step.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Coverage notice */}
      <section className="py-10 px-4 bg-earth-50 border-t border-earth-100">
        <div className="max-w-3xl mx-auto flex gap-4 items-start">
          <div className="text-2xl shrink-0">ℹ️</div>
          <div>
            <h3 className="font-semibold text-earth-800 mb-1">Coverage notice</h3>
            <p className="text-earth-700 text-sm leading-relaxed">
              CampScout currently covers <strong>Parks Victoria</strong> campgrounds that use the
              online booking system. If a campground doesn&apos;t appear in our{" "}
              <a href="/campgrounds" className="underline font-medium hover:text-earth-900">
                coverage register
              </a>
              , we have no data for it — the absence of results does not mean the campground is fully booked.
              Always check Parks Victoria directly for complete availability.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
