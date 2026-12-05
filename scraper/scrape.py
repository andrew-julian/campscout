#!/usr/bin/env python3
"""
CampScout - Parks Victoria Availability Scraper (Playwright edition)
Uses headless Chromium to click "View Availability" and extract the rendered grid.
"""

import json
import re
import time
from datetime import datetime, timezone
from pathlib import Path

from playwright.sync_api import sync_playwright, TimeoutError as PWTimeout

BASE_URL = "https://bookings.parks.vic.gov.au"
DATA_DIR = Path(__file__).parent.parent / "data"
AVAILABILITY_DIR = DATA_DIR / "availability"

# Chromium path (ms-playwright install)
CHROMIUM_PATH = "/Users/mimisbrunnr/Library/Caches/ms-playwright/chromium-1223/chrome-mac/Chromium.app/Contents/MacOS/Chromium"


def clean_site_name(raw: str) -> str:
    """
    Raw text looks like: "Lake Elizabeth CampgroundCampsite 01- Ro..."
    Extract just "Campsite 01" (or similar short name after the campground name).
    """
    # Strip leading/trailing whitespace
    text = raw.strip()
    # Try to find "Campsite XX" or "Site XX" pattern
    m = re.search(r"((?:Campsite|Site|Camp|Hut|Shelter)\s*\d+[A-Za-z]?(?:\s*[-–]\s*\w+)?)", text, re.IGNORECASE)
    if m:
        return m.group(1).strip()
    # If no pattern matches, try removing the campground name prefix
    # Campground names typically end where the site name begins (capital letter after lowercase)
    m2 = re.search(r"[a-z]([A-Z].+)$", text)
    if m2:
        return m2.group(1).strip()
    # Fallback: just trim to 40 chars
    return text[:40].strip()


def parse_date_from_header(text: str) -> str | None:
    """Parse a date column header into YYYY-MM-DD."""
    text = text.strip()
    for fmt in ["%d/%m/%Y", "%d %b %Y", "%d %B %Y", "%Y-%m-%d"]:
        try:
            return datetime.strptime(text, fmt).strftime("%Y-%m-%d")
        except ValueError:
            continue
    # Try partial formats like "5 Dec" (assume current year)
    for fmt in ["%d %b", "%d %B"]:
        try:
            d = datetime.strptime(text, fmt)
            now = datetime.now()
            year = now.year if d.month >= now.month else now.year + 1
            return f"{year}-{d.month:02d}-{d.day:02d}"
        except ValueError:
            continue
    return None


def scrape_campground(page, campground: dict) -> dict:
    slug = campground["slug"]
    url = f"{BASE_URL}/book/{slug}"
    scraped_at = datetime.now(timezone.utc).isoformat()

    print(f"  → {slug}")

    records = []

    try:
        page.goto(url, wait_until="domcontentloaded", timeout=30000)

        # Click the "View Availability" button
        try:
            btn = page.locator(".beg-action-button").filter(has_text="View Availability").first
            btn.wait_for(state="visible", timeout=15000)
            btn.click()
        except PWTimeout:
            print(f"    ⚠️  No 'View Availability' button found for {slug}")
            return {"slug": slug, "records": [], "error": "no_button"}

        # Wait for the grid to render
        try:
            page.wait_for_selector(".availability-grid-row", timeout=20000)
        except PWTimeout:
            print(f"    ⚠️  Availability grid did not render for {slug}")
            return {"slug": slug, "records": [], "error": "grid_timeout"}

        # Extract date column headers
        # They're typically in .availability-grid-header or thead th elements
        date_headers = []
        header_els = page.query_selector_all(
            ".availability-grid-header .availability-grid-body-availability, "
            ".availability-grid-header th, "
            ".availability-grid-header td"
        )
        if not header_els:
            # Try to get dates from first row's data attributes
            first_cells = page.query_selector_all(
                ".availability-grid-row:first-child .availability-grid-body-availability"
            )
            for cell in first_cells:
                d = (
                    cell.get_attribute("data-date")
                    or cell.get_attribute("data-day")
                    or cell.get_attribute("title")
                    or ""
                )
                date_headers.append(d)
        else:
            for el in header_els:
                date_headers.append(el.inner_text().strip())

        # Parse date headers
        parsed_dates = [parse_date_from_header(h) for h in date_headers]

        # Extract rows
        rows = page.query_selector_all(".availability-grid-row")
        print(f"    Found {len(rows)} site rows")

        for row in rows:
            # Get site name from first cell / header
            name_el = row.query_selector(
                ".availability-grid-row-header, th, "
                "td:first-child, .availability-grid-row-name"
            )
            if not name_el:
                continue
            raw_name = name_el.inner_text()
            site_name = clean_site_name(raw_name)
            if not site_name:
                continue

            # Get availability cells
            cells = row.query_selector_all(".availability-grid-body-availability")

            for i, cell in enumerate(cells):
                classes = cell.get_attribute("class") or ""
                available = "available" in classes and "unavailable" not in classes

                # Get date — from parsed headers, data attribute, or title
                date = None
                if i < len(parsed_dates) and parsed_dates[i]:
                    date = parsed_dates[i]
                else:
                    raw_date = (
                        cell.get_attribute("data-date")
                        or cell.get_attribute("data-day")
                        or cell.get_attribute("title")
                        or ""
                    )
                    date = parse_date_from_header(raw_date)

                if date:
                    records.append({
                        "campground_slug": slug,
                        "site_name": site_name,
                        "date": date,
                        "available": 1 if available else 0,
                        "scraped_at": scraped_at,
                    })

    except Exception as e:
        print(f"    ❌ Error: {e}")
        return {"slug": slug, "records": [], "error": str(e)}

    print(f"    ✅ {len(records)} availability records")
    return {
        "slug": slug,
        "name": campground.get("name", slug),
        "scraped_at": scraped_at,
        "records": records,
    }


def run():
    campgrounds_path = DATA_DIR / "campgrounds.json"
    if not campgrounds_path.exists():
        print("❌ campgrounds.json not found. Run catalogue.py first.")
        return

    with open(campgrounds_path) as f:
        campgrounds = json.load(f)

    # Only scrape campgrounds that have operator_id (confirmed in BookEasy)
    scrapeable = [cg for cg in campgrounds if cg.get("operator_id")]
    print(f"Scraping {len(scrapeable)}/{len(campgrounds)} campgrounds (those with known operatorId)")

    AVAILABILITY_DIR.mkdir(parents=True, exist_ok=True)

    with sync_playwright() as pw:
        browser = pw.chromium.launch(
            executable_path=CHROMIUM_PATH,
            headless=True,
            args=["--no-sandbox", "--disable-dev-shm-usage"],
        )
        context = browser.new_context(
            user_agent="Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
            viewport={"width": 1280, "height": 800},
        )

        for i, cg in enumerate(scrapeable):
            print(f"\n[{i+1}/{len(scrapeable)}] {cg['slug']}")
            page = context.new_page()
            try:
                result = scrape_campground(page, cg)
            finally:
                page.close()

            # Save to file
            out_path = AVAILABILITY_DIR / f"{cg['slug']}.json"
            output = {
                "slug": cg["slug"],
                "name": cg.get("name", cg["slug"]),
                "scraped_at": result.get("scraped_at", datetime.now(timezone.utc).isoformat()),
                "records": result.get("records", []),
            }
            with open(out_path, "w") as f:
                json.dump(output, f, indent=2)

            if i < len(scrapeable) - 1:
                time.sleep(1.5)  # polite delay between campgrounds

        browser.close()

    # Summary
    total = sum(
        len(json.load(open(AVAILABILITY_DIR / f"{cg['slug']}.json")).get("records", []))
        for cg in scrapeable
        if (AVAILABILITY_DIR / f"{cg['slug']}.json").exists()
    )
    print(f"\n✅ Done. {total} total availability records across {len(scrapeable)} campgrounds.")
    print(f"   Output: {AVAILABILITY_DIR}/")


if __name__ == "__main__":
    run()
