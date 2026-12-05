import Link from "next/link";

export default function Footer() {
  return (
    <footer className="bg-forest-900 text-forest-200 mt-auto">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-8">
          <div>
            <div className="flex items-center gap-2 font-display font-bold text-lg text-white mb-3">
              <span>🏕️</span>
              <span>CampScout</span>
            </div>
            <p className="text-sm text-forest-300 leading-relaxed">
              A better way to find available campsites across Victoria&apos;s national parks.
              We show availability — booking happens on Parks Victoria.
            </p>
          </div>
          <div>
            <h3 className="font-semibold text-white mb-3">Navigate</h3>
            <ul className="space-y-2 text-sm">
              <li><Link href="/" className="hover:text-white transition-colors">Search Availability</Link></li>
              <li><Link href="/campgrounds" className="hover:text-white transition-colors">Coverage Register</Link></li>
              <li><Link href="/watch" className="hover:text-white transition-colors">Set a Watch Alert</Link></li>
            </ul>
          </div>
          <div>
            <h3 className="font-semibold text-white mb-3">About</h3>
            <ul className="space-y-2 text-sm">
              <li>
                <a
                  href="https://www.parks.vic.gov.au"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-white transition-colors"
                >
                  Parks Victoria ↗
                </a>
              </li>
              <li>
                <a
                  href="https://bookings.parks.vic.gov.au"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-white transition-colors"
                >
                  PV Bookings ↗
                </a>
              </li>
            </ul>
          </div>
        </div>
        <div className="border-t border-forest-800 mt-8 pt-6 text-xs text-forest-400 flex flex-col sm:flex-row justify-between gap-2">
          <p>CampScout is an independent tool. Not affiliated with Parks Victoria.</p>
          <p>Availability data refreshed every 2 hours.</p>
        </div>
      </div>
    </footer>
  );
}
