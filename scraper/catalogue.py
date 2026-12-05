#!/usr/bin/env python3
"""
CampScout - Parks Victoria Campground Catalogue Scraper
Fetches all campground slugs and their BookEasy parameters.
"""

import json
import re
import time
from pathlib import Path
from urllib.parse import urljoin

import requests
from bs4 import BeautifulSoup

BASE_URL = "https://bookings.parks.vic.gov.au"
BOOK_URL = f"{BASE_URL}/book"
DATA_DIR = Path(__file__).parent.parent / "data"

HEADERS = {
    "User-Agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
    "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,*/*;q=0.8",
    "Accept-Language": "en-AU,en;q=0.9",
}

# Known campgrounds as a fallback / seed
KNOWN_CAMPGROUNDS = [
    {"slug": "lake-elizabeth-campground", "name": "Lake Elizabeth Campground"},
    {"slug": "hammonds-campground", "name": "Hammonds Campground"},
    {"slug": "big-hill-campground", "name": "Big Hill Campground"},
]


def fetch_campground_list(session: requests.Session) -> list[dict]:
    """Scrape the main booking page for all campground slugs."""
    print(f"Fetching campground list from {BOOK_URL}...")
    try:
        resp = session.get(BOOK_URL, headers=HEADERS, timeout=30)
        resp.raise_for_status()
    except requests.RequestException as e:
        print(f"Warning: Could not fetch campground list: {e}")
        print("Using known campgrounds as fallback.")
        return KNOWN_CAMPGROUNDS

    soup = BeautifulSoup(resp.text, "html.parser")
    campgrounds = []
    seen_slugs = set()

    # Look for links matching /book/<slug>
    for a in soup.find_all("a", href=True):
        href = a["href"]
        match = re.match(r"^(?:https?://[^/]+)?/book/([a-z0-9-]+)/?$", href)
        if match:
            slug = match.group(1)
            if slug and slug not in seen_slugs:
                seen_slugs.add(slug)
                name = a.get_text(strip=True) or slug.replace("-", " ").title()
                campgrounds.append({"slug": slug, "name": name})

    if not campgrounds:
        print("No campgrounds found via scraping. Using known campgrounds.")
        return KNOWN_CAMPGROUNDS

    print(f"Found {len(campgrounds)} campgrounds.")
    return campgrounds


def extract_availability_params(html: str) -> dict | None:
    """Extract BookEasy params from window.productAvailabilityParams."""
    match = re.search(
        r"window\.productAvailabilityParams\s*=\s*(\{[^;]+\})", html
    )
    if not match:
        return None
    try:
        params = json.loads(match.group(1))
        return params
    except json.JSONDecodeError as e:
        print(f"  Warning: Could not parse productAvailabilityParams: {e}")
        return None


def enrich_campground(session: requests.Session, campground: dict) -> dict:
    """Fetch a campground page and extract its BookEasy parameters."""
    slug = campground["slug"]
    url = f"{BOOK_URL}/{slug}"
    print(f"  Fetching {url}...")

    try:
        resp = session.get(url, headers=HEADERS, timeout=30)
        resp.raise_for_status()
    except requests.RequestException as e:
        print(f"  Error fetching {url}: {e}")
        return {**campground, "url": url, "operator_id": None, "control_id": None, "error": str(e)}

    params = extract_availability_params(resp.text)
    if params:
        result = {
            **campground,
            "url": url,
            "operator_id": params.get("operatorId"),
            "control_id": params.get("controlId"),
            "raw_params": params,
        }
        print(f"  → operatorId={result['operator_id']}, controlId={result['control_id']}")
        return result
    else:
        print(f"  Warning: No availability params found for {slug}")
        return {**campground, "url": url, "operator_id": None, "control_id": None}


def run():
    DATA_DIR.mkdir(parents=True, exist_ok=True)
    session = requests.Session()

    campgrounds = fetch_campground_list(session)
    enriched = []

    for i, cg in enumerate(campgrounds):
        print(f"\n[{i+1}/{len(campgrounds)}] {cg['slug']}")
        enriched_cg = enrich_campground(session, cg)
        enriched.append(enriched_cg)
        if i < len(campgrounds) - 1:
            time.sleep(0.5)

    output_path = DATA_DIR / "campgrounds.json"
    with open(output_path, "w") as f:
        json.dump(enriched, f, indent=2)

    print(f"\n✅ Saved {len(enriched)} campgrounds to {output_path}")
    return enriched


if __name__ == "__main__":
    run()
